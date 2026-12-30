import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shader";

export interface LagoonFrame {
  seconds: number;
  // Compass bearing and height of the sun, in degrees.
  sunAzimuth: number;
  sunElevation: number;
  // Compass bearing the eye looks at, in degrees.
  yaw: number;
  // Where the water's surface crosses the screen, from -1 at the bottom to 1 at the top.
  waterline: number;
  // Where the horizon sits on the screen, on the same scale.
  horizon: number;
  // Half the width of the column where words are set, in screen heights.
  textHalfWidth: number;
}

export interface LagoonRenderer {
  draw(frame: LagoonFrame): void;
  resize(): void;
  dispose(): void;
}

const RAD = Math.PI / 180;
// Beyond this the shader costs more than the eye gains.
const MAX_PIXEL_RATIO = 1.5;
const UNIFORMS = ["uRes", "uTime", "uSun", "uYaw", "uLine", "uHorizon", "uText"] as const;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Shader could not be created");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Shader error");
  return shader;
}

// Returns null where WebGL 2 is missing: the caller keeps its still photo.
export function createLagoonRenderer(canvas: HTMLCanvasElement): LagoonRenderer | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Program error");
  gl.useProgram(program);

  // One triangle that covers the screen.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const [uRes, uTime, uSun, uYaw, uLine, uHorizon, uText] = UNIFORMS.map((name) => gl.getUniformLocation(program, name));

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  };
  resize();

  return {
    resize,
    draw(frame) {
      const azimuth = frame.sunAzimuth * RAD;
      const elevation = frame.sunElevation * RAD;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, frame.seconds);
      gl.uniform3f(uSun, Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation));
      gl.uniform1f(uYaw, frame.yaw * RAD);
      gl.uniform1f(uLine, frame.waterline);
      gl.uniform1f(uHorizon, frame.horizon);
      gl.uniform1f(uText, frame.textHalfWidth);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    // The context belongs to the canvas and is reused if the component mounts again: only free what was created here.
    dispose() {
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    },
  };
}
