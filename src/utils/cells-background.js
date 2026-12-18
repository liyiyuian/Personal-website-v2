// The animated "cells" background behind the whole page.
//
// It runs the CELLS shader from Vanta.js on a bare WebGL context, in place of
// three.js (about 600 KB) and Vanta loaded from a CDN, and draws it at half the
// screen's resolution and 30 frames a second, which looks the same at a fraction
// of the cost. Without GPU acceleration, or with `animate: false` (reduced
// motion), it draws one still frame.
//
// The fragment shader is adapted from Vanta.js (https://github.com/tengbao/vanta):
//
//   Copyright 2020 Teng Bao
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy
//   of this software and associated documentation files (the "Software"), to deal
//   in the Software without restriction, including without limitation the rights
//   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//   copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included in
//   all copies or substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//   SOFTWARE.

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

// Vanta's shader with one change: gl_FragCoord is multiplied by uScale, so the
// pattern keeps its size on screen whatever resolution the canvas renders at.
const FRAG = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec3 color1;
uniform vec3 color2;
uniform float size;
uniform float uScale;

float length2(vec2 p) { return dot(p, p); }

float noise(vec2 p) {
  return fract(sin(fract(sin(p.x) * (43.13311)) + p.y) * 31.0011);
}

float worley(vec2 p) {
  float d = 1e30;
  for (int xo = -1; xo <= 1; ++xo) {
    for (int yo = -1; yo <= 1; ++yo) {
      vec2 tp = floor(p) + vec2(xo, yo);
      d = min(d, length2(p - tp - vec2(noise(tp))));
    }
  }
  vec2 uv = gl_FragCoord.xy * uScale / iResolution.xy;
  float timeOffset = 0.15 * sin(iTime * 2.0 + 10.0 * (uv.x - uv.y));
  return 3.0 * exp(-4.0 * abs(2.0 * d - 1.0 + timeOffset));
}

float fworley(vec2 p) {
  return sqrt(sqrt(sqrt(
    1.1 *
    worley(p * 5. + .3 + iTime * .0525) *
    sqrt(worley(p * 50. / size + 0.3 + iTime * -0.15)) *
    sqrt(sqrt(worley(p * -10. + 9.3))))));
}

void main() {
  vec2 uv = gl_FragCoord.xy * uScale / iResolution.xy;
  float t = fworley(uv * iResolution.xy / 1500.0);
  t *= exp(-length2(abs(0.7 * uv - 1.0)));

  float tExp = pow(t, 0.5 - t);
  vec3 c1 = color1 * (1.0 - t);
  vec3 c2 = color2 * tExp;

  gl_FragColor = vec4(pow(t, 1.0 - t) * (c1 + c2), 1.0);
}`;

const rgb = hex => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];

// Vanta renders CELLS at a third of the resolution on phones (scaleMobile: 3),
// which also makes the cells look three times larger there. Keep that.
const vantaScale = () =>
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
  window.innerWidth < 600
    ? 3
    : 1;

export function startCellsBackground(el, options = {}) {
  const {
    color1 = 0x0a192f,
    color2 = 0x112240,
    size = 1.5,
    speed = 2.0,
    renderScale = 0.5, // canvas pixels per CSS pixel
    fps = 30,
    animate = true,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;display:block';
  const attrs = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };

  // No GPU acceleration: draw one frame and leave it, instead of animating at 5-20 fps.
  let animated = animate;
  let gl = canvas.getContext('webgl', { ...attrs, failIfMajorPerformanceCaveat: true });
  if (!gl) {
    animated = false;
    gl = canvas.getContext('webgl', attrs);
  }
  if (!gl) {
    return { destroy() {}, canvas: null };
  }

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  let uniforms = null;
  const setup = () => {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return false;
    }
    gl.useProgram(program);
    // One triangle that covers the whole canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    uniforms = {};
    for (const name of ['iResolution', 'iTime', 'color1', 'color2', 'size', 'uScale']) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform3fv(uniforms.color1, rgb(color1));
    gl.uniform3fv(uniforms.color2, rgb(color2));
    gl.uniform1f(uniforms.size, size);
    return true;
  };
  if (!setup()) {
    return { destroy() {}, canvas: null };
  }
  el.appendChild(canvas);

  let time = 0; // shader seconds; Vanta advances it by `speed` per real second
  const draw = () => {
    gl.uniform1f(uniforms.iTime, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const width = Math.max(el.offsetWidth, 200);
    const height = Math.max(el.offsetHeight, 200);
    const dpr = window.devicePixelRatio || 1;
    const vScale = vantaScale();
    canvas.width = Math.max(1, Math.round(width * renderScale));
    canvas.height = Math.max(1, Math.round(height * renderScale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.iResolution, width / vScale, height / vScale);
    // Vanta's canvas has dpr / vScale pixels per CSS pixel; ours has renderScale.
    gl.uniform1f(uniforms.uScale, dpr / vScale / renderScale);
    draw();
  };
  resize();
  window.addEventListener('resize', resize);

  let frame = 0;
  let last = 0;
  const interval = 1000 / fps;
  const loop = now => {
    frame = requestAnimationFrame(loop);
    const elapsed = now - last;
    if (elapsed < interval - 1) {
      return;
    }
    last = now;
    // After a pause (hidden tab) carry on from where it stopped, without a jump.
    time += (speed * Math.min(elapsed, 100)) / 1000;
    draw();
  };
  if (animated) {
    frame = requestAnimationFrame(loop);
  }

  const onLost = event => {
    event.preventDefault();
    cancelAnimationFrame(frame);
  };
  const onRestored = () => {
    if (setup()) {
      resize();
      if (animated) {
        frame = requestAnimationFrame(loop);
      }
    }
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    canvas,
    animated,
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) {
        ext.loseContext();
      }
      canvas.remove();
    },
  };
}
