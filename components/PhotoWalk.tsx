"use client";

import { useEffect, useRef } from "react";

export interface WalkPhoto {
  src: string;
  // The point of the photo kept in view when it is cropped, as shares of its width and height (same as object-position).
  focusX: number;
  focusY: number;
}

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

// Draws the photo in view. Between two photos, the next one rises from the bottom of the screen like the tide:
// a wavy waterline, the picture lifted a little on each side of it, and a thin line of light on the line itself.
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uRes;
uniform vec4 uFromFit; // aspect, focus x, focus y, zoom
uniform vec2 uShift; // how far each photo has travelled inside the screen, as a share of its height
uniform vec4 uToFit;
uniform float uProgress;
uniform float uTime;

const float SWELL = 0.035;

vec2 cover(vec2 uv, vec4 fit, float shift) {
  float screen = uRes.x / uRes.y;
  vec2 shown = vec2(min(screen / fit.x, 1.0), min(fit.x / screen, 1.0)) / fit.w;
  vec2 corner = (1.0 - shown) * fit.yz;
  corner.y = clamp(corner.y + shift, 0.0, 1.0 - shown.y);
  return corner + shown * uv;
}

void main() {
  float swell = sin(vUv.x * 7.0 + uTime * 0.9) * 0.6 + sin(vUv.x * 17.0 - uTime * 1.4) * 0.4;
  float line = uProgress * (1.0 + 2.0 * SWELL) - SWELL + SWELL * swell;
  float depth = vUv.y - line;
  float moving = step(0.0005, uProgress) * step(uProgress, 0.9995);
  float bend = exp(-abs(depth) * 22.0) * 0.006 * moving;
  vec2 uv = vUv + vec2(0.0, bend * sign(depth));
  vec3 above = texture(uFrom, cover(uv, uFromFit, uShift.x)).rgb;
  vec3 below = texture(uTo, cover(uv, uToFit, uShift.y)).rgb;
  vec3 color = mix(below, above, smoothstep(-0.0015, 0.0015, depth));
  color += vec3(0.2) * smoothstep(0.002, 0.0, abs(depth)) * moving;
  outColor = vec4(color, 1.0);
}`;

const MAX_PIXEL_RATIO = 2;
// Parallax: each photo is drawn a little larger than the screen and travels inside it more slowly than the page,
// by PARALLAX of its height for each screen scrolled.
const ZOOM = 1.14;
const PARALLAX = 0.045;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

// Sits behind the steps of a `.walk` and draws their photos with the tide between them. Until every photo is loaded,
// and wherever WebGL 2 is missing, each step shows its own photo instead.
export function PhotoWalk({ photos }: { photos: WalkPhoto[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const walk = canvas?.closest<HTMLElement>(".walk");
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false });
    if (!canvas || !walk || !gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uRes = uniform("uRes");
    const uFromFit = uniform("uFromFit");
    const uToFit = uniform("uToFit");
    const uProgress = uniform("uProgress");
    const uShift = uniform("uShift");
    const uTime = uniform("uTime");
    gl.uniform1i(uniform("uFrom"), 0);
    gl.uniform1i(uniform("uTo"), 1);

    const steps = Array.from(walk.querySelectorAll<HTMLElement>(".walk-step"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const textures: WebGLTexture[] = [];
    const aspects: number[] = [];
    let disposed = false;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
      const height = Math.round(canvas.clientHeight * Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      // The photo in view belongs to the last step whose top has reached the top of the view; the next one rises as
      // its own step comes up the screen.
      const view = canvas.getBoundingClientRect();
      let current = 0;
      steps.forEach((step, index) => {
        if (step.getBoundingClientRect().top <= view.top + 1) current = index;
      });
      const next = Math.min(current + 1, steps.length - 1);
      const nextTop = steps[next].getBoundingClientRect().top - view.top;
      const progress = next === current ? 0 : Math.min(1, Math.max(0, 1 - nextTop / view.height));
      // Screens scrolled since the step's photo filled the view: negative while it is still rising.
      const travelled = (index: number) => (view.top - steps[index].getBoundingClientRect().top) / view.height;
      const shift = (index: number) => (still ? 0 : -PARALLAX * Math.min(1.5, Math.max(-1, travelled(index))));
      const fit = (index: number) =>
        [aspects[index], photos[index].focusX, 1 - photos[index].focusY, still ? 1 : ZOOM] as const;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[current]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures[next]);
      gl.uniform2f(uRes, width, height);
      gl.uniform4f(uFromFit, ...fit(current));
      gl.uniform4f(uToFit, ...fit(next));
      gl.uniform2f(uShift, shift(current), shift(next));
      gl.uniform1f(uProgress, progress);
      gl.uniform1f(uTime, still ? 0 : performance.now() / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // The waterline keeps moving while it is on screen.
      if (!still && progress > 0 && progress < 1) schedule();
    };
    const schedule = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    };

    Promise.all(photos.map((photo) => loadImage(photo.src)))
      .then((images) => {
        if (disposed) return;
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        images.forEach((image, index) => {
          const texture = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          textures[index] = texture;
          aspects[index] = image.naturalWidth / image.naturalHeight;
        });
        draw();
        walk.dataset.live = "true";
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      })
      .catch(() => {
        // A photo failed to load: the steps keep showing their own.
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      walk.dataset.live = "false";
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [photos]);

  return (
    <div className="walk-view" aria-hidden="true">
      <canvas ref={canvasRef} className="walk-canvas" />
    </div>
  );
}
