const themes = {
  earth: {
    horizon: '#2d4c60', zenith: '#0c2334', land: '#283b3b', field: '#304746',
    hedge: '#2a4742', leaves: '#44625b', lot: '#435359', roof: '#728891',
    wall: '#536974', trim: '#93a8ac', road: '#29343d', shoulder: '#3e494c',
    line: '#bac9bf', accent: '#67d4ef', truck: '#c1d1d0', cab: '#54b7d6',
  },
  dispatch: {
    horizon: '#c3d7d9', zenith: '#769dab', land: '#74877b', field: '#859a85',
    hedge: '#607c70', leaves: '#688778', lot: '#7a8a8d', roof: '#c4d1cd',
    wall: '#9aaca9', trim: '#e6ece6', road: '#4a5960', shoulder: '#687777',
    line: '#edf0de', accent: '#64d7ed', truck: '#e3e8de', cab: '#1c7f9c',
  },
};

const originX = 23;
const destinationX = 596;
const sceneCache = {};
const clamp = value => Math.min(1, Math.max(0, value));
const ease = value => clamp(value) ** 2 * (3 - 2 * clamp(value));
const lerp = (start, end, value) => start + (end - start) * value;
const roadAt = x => 18 * Math.sin(x / 86) + 10 * Math.sin(x / 164);
const roadPoint = (x, lateral = 0, height = 0) => [x, height, roadAt(x) + lateral];

function shade(hex, scale) {
  const value = parseInt(hex.slice(1), 16);
  const channels = [value >> 16, value >> 8 & 255, value & 255];
  return '#' + channels.map(channel => Math.min(255, Math.round(channel * scale))
    .toString(16).padStart(2, '0')).join('');
}

function face(faces, color, ...vertices) {
  faces.push({ color, vertices });
}

function plane(faces, x, z, length, width, height, color) {
  face(faces, color, [x, height, z], [x + length, height, z],
    [x + length, height, z + width], [x, height, z + width]);
}

function box(faces, transform, x0, y0, z0, length, height, width, colors) {
  const [top, end, side] = colors;
  const corners = [
    [x0, y0, z0], [x0 + length, y0, z0], [x0 + length, y0, z0 + width], [x0, y0, z0 + width],
    [x0, y0 + height, z0], [x0 + length, y0 + height, z0],
    [x0 + length, y0 + height, z0 + width], [x0, y0 + height, z0 + width],
  ].map(vertex => transform(...vertex));
  for (const [color, indices] of [
    [side, [0, 1, 5, 4]], [end, [1, 2, 6, 5]], [side, [2, 3, 7, 6]],
    [end, [3, 0, 4, 7]], [top, [4, 5, 6, 7]],
  ]) face(faces, color, ...indices.map(index => corners[index]));
}

const world = (x, y, z) => [x, y, z];

function depot(faces, palette, x, roadZ, length, large) {
  const depth = large ? 32 : 23;
  const height = large ? 12 : 8;
  const z = roadZ + 39;
  plane(faces, x - 18, roadZ + 11, length + 35, depth + 44, .12, palette.lot);
  plane(faces, x + 4, z - 9, length + 3, 9, .14, shade(palette.lot, .79));
  plane(faces, x - 20, z + 2, length + 12, depth + 6, .17, shade(palette.lot, .73));
  box(faces, world, x, .18, z, length, height, depth,
    [palette.roof, shade(palette.wall, .73), palette.wall]);
  box(faces, world, x + 1, height + .18, z + 1, length - 2, .63, depth - 2,
    [shade(palette.roof, 1.04), shade(palette.wall, .81), shade(palette.roof, .73)]);
  for (let i = 5; i < length - 3; i += 5) {
    plane(faces, x + i, z + 2, .18, depth - 4, height + .83, shade(palette.roof, .83));
    plane(faces, x + i, z - 8.7, .18, 7.4, .19, shade(palette.line, .73));
    if (large) {
      face(faces, shade(palette.wall, .52), [x+i-1, .5, z-.03], [x+i+2, .5, z-.03],
        [x+i+2, 4.4, z-.03], [x+i-1, 4.4, z-.03]);
    }
  }
  if (!large) {
    box(faces, world, x + 3, .24, z - .75, length - 6, 4.4, .5,
      [palette.trim, palette.wall, '#334e5d']);
    for (let i = 4; i < length - 4; i += 4) {
      box(faces, world, x + i, .24, z - .85, .2, 4.4, .65,
        [palette.trim, palette.trim, palette.trim]);
    }
  }
  box(faces, world, x + 6, height + .82, z + 4, length / 3, .54, 2.8,
    [shade(palette.roof, 1.15), palette.wall, palette.trim]);
}

function tree(faces, palette, x, z, size) {
  const ground = .18;
  const crown = size * .7;
  const peak = [x + .6, size * 1.35, z + .3];
  const corners = [
    [x - crown, ground + size*.4, z], [x, ground + size*.4, z - crown],
    [x + crown, ground + size*.4, z], [x, ground + size*.4, z + crown],
  ];
  plane(faces, x - size * 1.2, z - size * .4, size * 1.51, size, .14, shade(palette.land, .81));
  for (let i = 0; i < corners.length; i++) {
    face(faces, i % 2 ? palette.leaves : palette.hedge, corners[i], corners[(i + 1) % 4], peak);
  }
}

function buildScenery(palette) {
  const faces = [];
  for (let x = -180; x < 875; x += 30) {
    for (let z = -320; z < 331; z += 30) {
      const variation = .96 + .047 * Math.sin(x * .13 + z * .15);
      plane(faces, x, z, 30.05, 30.05, 0, shade(palette.land, variation));
    }
  }
  const terrainEnd = faces.length;
  for (let x = -130; x < 800; x += 13) {
    const end = x + 13.02;
    for (const [near, far, height, color] of [
      [-12.7, 12.7, .26, palette.shoulder], [-10.2, 10.2, .29, palette.road],
      [-9.5, -9.34, .33, palette.line], [9.34, 9.5, .33, palette.line],
    ]) {
      face(faces, color, roadPoint(x, near, height), roadPoint(end, near, height),
        roadPoint(end, far, height), roadPoint(x, far, height));
    }
    face(faces, shade(palette.line, .85), roadPoint(x, -.13, .36), roadPoint(x+5.4, -.13, .36),
      roadPoint(x+5.4, .13, .36), roadPoint(x, .13, .36));
  }
  const roadEnd = faces.length;
  const fields = [];
  for (let i = 0; i < 64; i++) {
    const x = -35 + i * 11;
    const side = i % 3 === 0 ? -1 : 1;
    const distance = 23 + 12 * (1 + Math.sin(i * 6.14));
    if (side > 0 && (x < 45 || x > 560)) continue;
    tree(faces, palette, x, roadAt(x) + distance * side, 2.4 + 1.3*(1 + Math.cos(i * 3.23)));
  }
  for (let i = 0; i < 10; i++) {
    const x = 65 + i * 52;
    const z = i % 2 ? -82 : 126;
    plane(fields, x, z, 44, 43, .09, palette.field);
    for (let row = 4; row < 41; row += 5) {
      plane(fields, x + 2, z + row, 40, 1.5, .15, shade(palette.field, .88));
    }
  }
  depot(faces, palette, 7, roadAt(originX), 35, false);
  depot(faces, palette, 568, roadAt(destinationX), 65, true);
  return [faces.slice(0, terrainEnd).concat(fields), faces.slice(terrainEnd, roadEnd), faces.slice(roadEnd)];
}

function makeCamera(progress, truckX, truckZ, mode) {
  let offset;
  if (mode === 'hybrid') {
    const pickup = [-57, 143, -104];
    const tracking = [-21, 70, -88];
    const delivery = [55, 120, -105];
    offset = progress < .46
      ? pickup.map((value, index) => lerp(value, tracking[index], ease(progress / .46)))
      : tracking.map((value, index) => lerp(value, delivery[index], ease((progress - .46) / .54)));
  } else if (mode === 'dispatch') {
    const arc = ease(progress);
    offset = [lerp(-57, 39, arc), lerp(129, 101, arc), lerp(-102, -111, arc)];
  } else if (progress < .29) {
    const shot = ease(progress / .29);
    offset = [lerp(-96, -68, shot), lerp(119, 69, shot), lerp(-111, -79, shot)];
  } else if (progress < .68) {
    const shot = ease((progress - .29) / .39);
    offset = [lerp(-28, 17, shot), lerp(151, 129, shot), lerp(-89, -103, shot)];
  } else {
    const shot = ease((progress - .68) / .32);
    offset = [lerp(66, 89, shot), lerp(69, 84, shot), lerp(-80, -90, shot)];
  }
  const focusX = truckX + (mode === 'hybrid' ? lerp(13, 7, ease((progress - .82) / .18)) : progress > .91 ? 7 : 13);
  const focusZ = truckZ + (mode === 'hybrid'
    ? 17 - 14 * ease((progress - .1) / .24) + 14 * ease((progress - .72) / .25)
    : progress < .2 || progress > .86 ? 17 : 3);
  const target = [focusX, 1.7, focusZ];
  const position = target.map((component, index) => component + offset[index]);
  const normalize = components => {
    const length = Math.hypot(...components);
    return components.map(component => component / length);
  };
  const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  const forward = normalize(offset.map(value => -value));
  const right = normalize(cross([0, 1, 0], forward));
  const up = cross(forward, right);
  return vertex => {
    const relative = vertex.map((component, index) => component - position[index]);
    const dot = axis => relative[0]*axis[0] + relative[1]*axis[1] + relative[2]*axis[2];
    return [dot(right), dot(up), dot(forward)];
  };
}

function clipNear(vertices) {
  const result = [];
  const near = 5;
  for (let index = 0; index < vertices.length; index++) {
    const current = vertices[index];
    const next = vertices[(index + 1) % vertices.length];
    if (current[2] >= near) result.push(current);
    if ((current[2] >= near) !== (next[2] >= near)) {
      const t = (near - current[2]) / (next[2] - current[2]);
      result.push([lerp(current[0], next[0], t), lerp(current[1], next[1], t), near]);
    }
  }
  return result;
}

function truckZAt(x) {
  return roadAt(x) - 4.7 + 35 * ease((x - 556) / 40);
}

function buildTruck(faces, palette, x, z) {
  const angle = Math.atan2(truckZAt(x + .4) - truckZAt(x - .4), .8);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const transform = (a, b, c) => [x + a*cos - c*sin, b + .37, z + a*sin + c*cos];
  const shadow = shade(palette.road, .6);
  face(faces, shadow, transform(-10, .01, -2.3), transform(11, .01, -2.1),
    transform(11, .01, 3.6), transform(-11, .01, 3.6));
  box(faces, transform, -10.4, .95, -1.8, 20.5, .58, 3.6, ['#4c5c60', '#202a30', '#253038']);
  for (const wheelX of [-7.7, -5.6, 6.7]) {
    for (const side of [-1, 1]) {
      const rimZ = side * 2.18;
      const polygon = radius => Array.from({ length: 12 }, (_, i) => {
        const step = i / 12 * Math.PI * 2;
        return transform(wheelX + radius*Math.cos(step), .95 + radius*Math.sin(step), rimZ);
      });
      face(faces, '#171f23', ...polygon(.91));
      face(faces, '#62767d', ...polygon(.46));
      face(faces, '#26343b', ...polygon(.19));
    }
  }
  box(faces, transform, -10, 1.63, -2.2, 13, 4.1, 4.4,
    [palette.truck, shade(palette.truck, .65), shade(palette.truck, .83)]);
  for (let rib = -9.6; rib < 2.7; rib += .84) {
    face(faces, shade(palette.truck, .74), transform(rib, 1.85, -2.23),
      transform(rib+.075, 1.85, -2.23), transform(rib+.075, 5.53, -2.23), transform(rib, 5.53, -2.23));
  }
  box(faces, transform, 3.7, 1.38, -2.16, 6.4, 3.78, 4.32,
    [palette.cab, shade(palette.cab, .71), shade(palette.cab, .86)]);
  face(faces, '#263e50', transform(10.14, 3.5, -1.93), transform(10.14, 3.5, 1.93),
    transform(10.14, 4.8, 1.93), transform(10.14, 4.8, -1.93));
  face(faces, '#263e50', transform(6.1, 3.5, -2.19), transform(9.69, 3.5, -2.19),
    transform(9.69, 4.8, -2.19), transform(6.1, 4.8, -2.19));
  for (const light of [-1.58, 1.58]) {
    face(faces, '#f4e7ba', transform(10.16, 2.1, light-.21), transform(10.16, 2.1, light+.21),
      transform(10.16, 2.38, light+.21), transform(10.16, 2.38, light-.21));
  }
}

function paintSiteCaption(ctx, project, position, title, color, scale) {
  const location = project(position);
  if (!location) return;
  const size = Math.round(lerp(10, 13, scale));
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  const textWidth = ctx.measureText(title).width;
  const x = location[0];
  const y = location[1];
  ctx.fillStyle = 'rgba(15, 32, 43, .82)';
  ctx.fillRect(x - textWidth/2 - 8, y - 31, textWidth + 16, size + 11);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x, y - 24 + size/2);
  ctx.fillRect(x-.6, y-20+size, 1.2, 10);
}

export function drawDroneRide(ctx, width, height, progress, mode = 'earth') {
  if (!ctx || width <= 1 || height <= 1) return;
  const time = clamp(progress);
  const theme = mode === 'earth' ? 'earth' : 'dispatch';
  const palette = themes[theme];
  const stage = clamp((time - .035) / .89);
  const x = lerp(originX, destinationX, ease(stage));
  const z = truckZAt(x);
  const view = makeCamera(time, x, z, mode);
  const focal = Math.min(width * 1.28, height * 1.55);
  const toScreen = p => [width * .51 + focal*p[0]/p[2], height * .48 - focal*p[1]/p[2]];
  const project = vertex => {
    const transformed = view(vertex);
    return transformed[2] > 5 ? toScreen(transformed) : null;
  };
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, palette.zenith);
  sky.addColorStop(.72, palette.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  sceneCache[theme] ??= buildScenery(palette);
  const [terrain, roads, structures] = sceneCache[theme];
  const truck = [];
  buildTruck(truck, palette, x, z);
  const drawList = [];
  for (const [layer, shapes] of [terrain, roads, structures.concat(truck)].entries()) {
    for (const { vertices, color } of shapes) {
      const relative = vertices.map(view);
      const depth = relative.reduce((total, corner) => total + corner[2], 0) / relative.length;
      if (depth > 720 || relative.every(p => p[2] < 5)) continue;
      const points = clipNear(relative).map(toScreen);
      if (points.length < 3 || points.every(p => p[0] < 0) || points.every(p => p[0] > width)
        || points.every(p => p[1] < 0) || points.every(p => p[1] > height)) continue;
      drawList.push({ layer, depth, color, points });
    }
  }
  drawList.sort((a, b) => a.layer - b.layer || b.depth - a.depth);
  for (const { color, points } of drawList) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  const labelScale = clamp(width / 850);
  if (time < .21) {
    paintSiteCaption(ctx, project, [24, 8.8, roadAt(originX) + 48], 'PICKUP', palette.accent, labelScale);
  }
  if (time > .84) {
    paintSiteCaption(ctx, project, [600, 13, roadAt(destinationX) + 50], 'DESTINATION', palette.accent, labelScale);
  }
}
