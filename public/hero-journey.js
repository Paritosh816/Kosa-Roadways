import { drawEarthIntro } from './hero-earth.js';
import { drawDroneRide } from './hero-drone.js';

const canvas = document.querySelector('.hero-journey-canvas');
const context = canvas?.getContext('2d', { alpha: false });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const zoomDuration = 1.85;
const rideDuration = 4.5;
const journeyDuration = 7.2;
const stillTime = zoomDuration + rideDuration * .47;

if (context) {
  let width = 0;
  let height = 0;
  let elapsed = 0;
  let previousTime;
  let frameId;

  function draw(time) {
    if (!width || !height) return;

    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    if (time < zoomDuration) {
      drawEarthIntro(context, width, height, time / zoomDuration, .44);
    } else {
      const progress = Math.min(1, (time - zoomDuration) / rideDuration);
      drawDroneRide(context, width, height, progress, 'hybrid');
    }

    // A brief dip joins the globe push-in to the first daylight shot.
    const distance = Math.abs(time - zoomDuration);
    const dipDuration = .13;
    if (distance < dipDuration) {
      context.fillStyle = `rgba(8, 19, 32, ${.76 * (1 - distance / dipDuration)})`;
      context.fillRect(0, 0, width, height);
    }
    canvas.classList.add('is-ready');
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;

    const density = Math.min(devicePixelRatio || 1, 1.75);
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    draw(reducedMotion.matches ? stillTime : elapsed);
  }

  function tick(now) {
    if (previousTime !== undefined) {
      elapsed = Math.min(journeyDuration, elapsed + (now - previousTime) / 1000);
    }
    previousTime = now;
    draw(elapsed);
    if (elapsed < journeyDuration) frameId = requestAnimationFrame(tick);
  }

  function syncPlayback() {
    cancelAnimationFrame(frameId);
    previousTime = undefined;
    draw(reducedMotion.matches ? stillTime : elapsed);
    if (!document.hidden && !reducedMotion.matches && elapsed < journeyDuration) {
      frameId = requestAnimationFrame(tick);
    }
  }

  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
  resize();
  syncPlayback();
}
