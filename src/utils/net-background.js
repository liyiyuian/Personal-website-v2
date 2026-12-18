// A drifting network of dots and lines, like the background of Duit's own site
// (Vanta NET, colour 0x458588), drawn on a 2D canvas instead of three.js. It
// runs at 30 frames a second only while its element is on screen, and draws a
// single still frame with `animate: false` (reduced motion).

const hexToRgb = hex => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];

export function startNetBackground(el, options = {}) {
  const {
    color = 0x458588,
    density = 1 / 9000, // dots per square pixel of the element
    maxDistance = 120, // pixels between two dots that a line joins
    speed = 0.18, // pixels a frame
    fps = 30,
    animate = true,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { destroy() {} };
  }
  el.appendChild(canvas);

  const [r, g, b] = hexToRgb(color);
  let width = 0;
  let height = 0;
  let dots = [];

  const seed = () => {
    const count = Math.max(12, Math.round(width * height * density));
    dots = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      };
    });
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const d = Math.hypot(dx, dy);
        if (d < maxDistance) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(1 - d / maxDistance) * 0.55})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
    for (const dot of dots) {
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const step = () => {
    for (const dot of dots) {
      dot.x += dot.vx;
      dot.y += dot.vy;
      if (dot.x < 0 || dot.x > width) dot.vx *= -1;
      if (dot.y < 0 || dot.y > height) dot.vy *= -1;
    }
  };

  const resize = () => {
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    seed();
    draw();
  };
  resize();

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObserver) resizeObserver.observe(el);

  let frame = 0;
  let last = 0;
  let visible = true;
  const interval = 1000 / fps;
  const loop = now => {
    frame = requestAnimationFrame(loop);
    if (now - last < interval - 1) return;
    last = now;
    step();
    draw();
  };
  const start = () => {
    if (animate && visible && !frame) frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  // Only animate while the element is on screen.
  const intersection =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      })
      : null;
  if (intersection) intersection.observe(el);
  start();

  return {
    destroy() {
      stop();
      if (resizeObserver) resizeObserver.disconnect();
      if (intersection) intersection.disconnect();
      canvas.remove();
    },
  };
}
