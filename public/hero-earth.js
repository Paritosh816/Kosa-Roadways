const degree = Math.PI / 180;
const tau = Math.PI * 2;

// Simplified shorelines for an illustrative globe. Coordinates are longitude and latitude.
const outlines = [
  [[-17,15],[-16,24],[-11,29],[-10,33],[-5,36],[1,37],[10,37],[12,33],[20,32],[27,31],[33,31],[34,27],[37,18],[42,12],[50,11],[51,9],[47,5],[44,-1],[41,-5],[40,-11],[35,-16],[35,-24],[32,-30],[27,-34],[19,-35],[15,-30],[12,-22],[12,-16],[8,-11],[9,-6],[8,2],[9,4],[4,6],[-2,5],[-7,5],[-11,7],[-15,11]],
  [[-10,36],[-9,43],[-2,44],[1,47],[-4,48],[-1,50],[6,53],[9,55],[14,54],[19,58],[20,63],[16,68],[24,71],[37,70],[43,67],[48,68],[61,69],[70,72],[82,73],[94,77],[108,75],[122,73],[138,72],[151,72],[166,67],[180,66],[177,62],[163,60],[159,52],[152,52],[141,49],[139,44],[132,43],[130,40],[126,38],[123,40],[119,39],[121,37],[120,34],[122,31],[119,27],[116,23],[110,21],[108,18],[109,12],[106,9],[102,8],[100,12],[99,9],[101,4],[104,1],[103,1],[99,6],[98,11],[97,17],[94,20],[92,21],[89,22],[87,22],[87,20],[84,19],[82,17],[81,16],[80,14],[80,11],[78,8],[77,8],[76,10],[75,13],[74,15],[73,17],[73,19],[72,21],[69,22],[68,24],[65,25],[62,25],[60,26],[57,27],[55,26],[56,24],[59,22],[58,19],[55,17],[51,16],[46,14],[43,13],[43,16],[41,20],[39,22],[37,25],[35,28],[35,30],[33,31],[33,35],[29,36],[26,38],[23,37],[22,40],[18,42],[13,45],[10,44],[15,41],[16,38],[12,38],[10,43],[6,43],[3,42],[0,39],[-6,36]],
  [[-10,52],[-8,55],[-6,55],[-6,52]], [[-5,50],[-5,55],[-6,58],[-2,59],[0,55],[2,52],[0,50]],
  [[48,-13],[51,-16],[49,-22],[46,-26],[43,-24],[44,-18]],
  [[79,10],[81,9],[82,7],[80,6],[79,7]], [[95,6],[99,4],[104,-1],[106,-5],[103,-6],[98,-3],[96,2]],
  [[106,-6],[111,-7],[116,-8],[114,-9],[109,-8]], [[108,7],[114,7],[119,2],[117,-4],[110,-3],[109,2]],
  [[119,0],[123,4],[125,2],[123,-1],[124,-5],[120,-5]], [[126,-6],[131,-3],[137,-2],[141,-3],[149,-6],[152,-9],[147,-10],[139,-7],[133,-8]],
  [[120,18],[123,19],[124,14],[121,12],[120,15]], [[124,12],[127,11],[127,6],[124,5],[122,8]],
  [[138,35],[142,42],[146,44],[145,39],[141,36],[138,32],[134,33]], [[109,20],[110,21],[111,19],[110,18]],
  [[113,-24],[114,-33],[117,-35],[124,-34],[129,-32],[137,-35],[143,-39],[149,-38],[153,-28],[153,-24],[150,-21],[145,-15],[144,-11],[142,-10],[141,-16],[137,-14],[135,-12],[131,-12],[129,-15],[125,-14],[120,-18],[115,-21]],
  [[145,-41],[148,-42],[147,-44],[145,-44]], [[-9,64],[-16,65],[-21,66],[-23,64],[-17,63]],
];

function surfacePoint(lon, lat) {
  lon *= degree;
  lat *= degree;
  const ring = Math.cos(lat);
  return [ring * Math.sin(lon), Math.sin(lat), ring * Math.cos(lon)];
}

function buildPath(points, closed = false) {
  const output = [];
  const end = closed ? points.length : points.length - 1;
  for (let i = 0; i < end; i++) {
    const [lon, lat] = points[i];
    const [nextLon, nextLat] = points[(i + 1) % points.length];
    const samples = Math.max(1, Math.ceil(Math.hypot(nextLon - lon, nextLat - lat) / 3));
    for (let n = 0; n < samples; n++) {
      const ratio = n / samples;
      output.push(surfacePoint(lon + (nextLon - lon) * ratio, lat + (nextLat - lat) * ratio));
    }
  }
  output.push(surfacePoint(...points[closed ? 0 : points.length - 1]));
  return output;
}

const land = outlines.map(points => buildPath(points, true));
const grid = [];
for (let longitude = -180; longitude < 180; longitude += 15) grid.push(buildPath([[longitude,-84],[longitude,84]]));
for (let latitude = -75; latitude <= 75; latitude += 15) grid.push(buildPath([[-180,latitude],[180,latitude]]));

const cityPoints = [[72.88,19.08],[73.86,18.52],[77.59,12.97],[78.48,17.38],[72.58,23.02],[77.21,28.62],[88.36,22.57],[80.27,13.08],[75.79,26.91],[79.08,21.15],[76.64,12.29],[82.97,25.32],[67.01,24.86],[90.41,23.81],[85.32,27.71],[55.27,25.2],[51.39,35.69],[46.72,24.71],[44.37,33.31],[31.24,30.04],[29.91,31.2],[39.2,21.55],[36.82,-1.29],[38.74,9.03],[31.24,-29.86],[28.05,-26.2],[100.5,13.76],[96.16,16.86],[103.82,1.35],[106.63,10.82],[114.17,22.32]].map(point => surfacePoint(...point));
const indiaLongitude = 79;
const indiaLatitude = 22.8;
const indiaFocus = surfacePoint(indiaLongitude, indiaLatitude);

const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function camera(longitude, latitude) {
  const sinLon = Math.sin(longitude * degree);
  const cosLon = Math.cos(longitude * degree);
  const sinLat = Math.sin(latitude * degree);
  const cosLat = Math.cos(latitude * degree);
  return ([x, y, z]) => {
    const forward = sinLon * x + cosLon * z;
    return [cosLon * x - sinLon * z, sinLat * forward - cosLat * y, cosLat * forward + sinLat * y];
  };
}

function atHorizon(a, b) {
  const t = a[2] / (a[2] - b[2]);
  const x = a[0] + (b[0] - a[0]) * t;
  const y = a[1] + (b[1] - a[1]) * t;
  const length = Math.hypot(x, y);
  return [x / length, y / length, 0];
}

function tracePath(ctx, vertices, project, closed = false) {
  const points = vertices.map(project);
  let start = 0;
  if (closed) {
    points.pop();
    start = points.findIndex(p => p[2] >= 0);
    if (start < 0) return;
  }
  let last = points[start];
  let exit;
  if (last[2] >= 0) ctx.moveTo(last[0], last[1]);
  for (let i = 1; i < points.length + Number(closed); i++) {
    const current = points[(start + i) % points.length];
    if (last[2] >= 0 && current[2] >= 0) {
      ctx.lineTo(current[0], current[1]);
    } else if (last[2] >= 0) {
      exit = atHorizon(last, current);
      ctx.lineTo(exit[0], exit[1]);
    } else if (current[2] >= 0) {
      const entry = atHorizon(last, current);
      if (closed && exit) {
        const from = Math.atan2(exit[1], exit[0]);
        const to = Math.atan2(entry[1], entry[0]);
        const sweep = ((to - from + Math.PI + tau) % tau) - Math.PI;
        ctx.arc(0, 0, 1, from, from + sweep, sweep < 0);
      } else {
        ctx.moveTo(entry[0], entry[1]);
      }
      ctx.lineTo(current[0], current[1]);
    }
    last = current;
  }
  if (closed) ctx.closePath();
}

function haze(ctx, x, y, radius, near, far) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, near);
  gradient.addColorStop(1, far);
  return gradient;
}

export function drawEarthIntro(ctx, width, height, progress, landingX) {
  const t = clamp(progress);
  const landing = ease((t - .25) / .75);
  const project = camera(48 + (indiaLongitude - 48) * landing, 11 + (indiaLatitude - 11) * landing);
  const [px, py] = project(indiaFocus);
  const wide = width > height * 1.25;
  const orbitX = wide ? .70 : .52;
  const focusX = width * (orbitX + ((landingX ?? orbitX) - orbitX) * landing);
  const focusY = height * .53;
  const radius = Math.min(height * .356, width * (wide ? .265 : .42)) * Math.exp(3.1 * landing + .23 * t);
  const lock = ease((t - .25) / .46);
  const centerX = focusX - px * radius * lock;
  const centerY = focusY - py * radius * lock;

  ctx.save();
  ctx.fillStyle = '#07131f';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = haze(ctx, focusX, focusY, Math.max(width, height) * .68, '#1e3d52', '#07131f');
  ctx.fillRect(0, 0, width, height);
  for (let i = 1; i <= 83; i++) {
    const x = ((i * 137.50776) % 100) * width / 100;
    const y = ((i * 63.79327) % 100) * height / 100;
    ctx.fillStyle = `rgba(190,224,244,${(.12 + (i % 6) * .066) * (1 - landing)})`;
    ctx.fillRect(x, y, i % 7 ? 1 : 1.6, i % 7 ? 1 : 1.6);
  }

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(radius, radius);
  ctx.fillStyle = haze(ctx, 0, 0, 1.16, '#4d99b4', '#4d99b400');
  ctx.beginPath();
  ctx.arc(0, 0, 1.16, 0, tau);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, tau);
  ctx.fillStyle = haze(ctx, -.46, -.32, 1.63, '#25495e', '#0b2334');
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = haze(ctx, -.40, -.42, 1.56, '#587568', '#233f45');
  ctx.lineWidth = Math.max(.65 / radius, .0012);
  ctx.strokeStyle = '#86a5a460';
  for (const outline of land) {
    ctx.beginPath();
    tracePath(ctx, outline, project, true);
    ctx.fill();
    ctx.stroke();
  }

  ctx.beginPath();
  for (const line of grid) tracePath(ctx, line, project);
  ctx.lineWidth = .55 / radius;
  ctx.strokeStyle = '#a6d0e321';
  ctx.stroke();

  const rim = ctx.createRadialGradient(0, 0, .72, 0, 0, 1);
  rim.addColorStop(0, '#132b3f00');
  rim.addColorStop(.94, '#234d7248');
  rim.addColorStop(1, '#9bddfa86');
  ctx.fillStyle = rim;
  ctx.fillRect(-1, -1, 2, 2);

  ctx.fillStyle = '#a5d1cb8e';
  const dotSize = 1.2 / radius;
  for (const city of cityPoints) {
    const [x, y, front] = project(city);
    if (front > 0.22) ctx.fillRect(x, y, dotSize, dotSize);
  }
  ctx.restore();

  const marker = ease((t - .32) / .25);
  const x = centerX + px * radius;
  const y = centerY + py * radius;
  ctx.globalAlpha *= marker;
  ctx.strokeStyle = '#83e6ff';
  ctx.lineWidth = 1.4;
  ctx.fillStyle = '#b0eeff';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, tau);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 10 + landing * 5, 0, tau);
  ctx.stroke();
  ctx.strokeStyle = '#83e6ff65';
  ctx.beginPath();
  ctx.arc(x, y, 18 + landing * 9, 0, tau);
  ctx.stroke();
  ctx.font = '600 11px Consolas, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d6f4ff';
  ctx.fillText('INDIA', x + 29, y - 4);
  ctx.restore();
}
