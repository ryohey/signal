import { rectToTriangles } from "@ryohey/webgl-react"
import {
  Attrib,
  Shader,
  uniformFloat,
  uniformMat4,
  uniformVec4,
} from "@ryohey/webgl-react/legacy"
import type { Rect } from "@signal-app/geometry"
import { uniform } from "./uniform"

class HorizontalGridBuffer {
  readonly buffers: {
    position: WebGLBuffer
  }

  constructor(private readonly gl: WebGLRenderingContext) {
    this.buffers = {
      position: gl.createBuffer(),
    }
  }

  update(rect: Rect) {
    const gl = this.gl
    const positions = rectToTriangles(rect)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.position)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.DYNAMIC_DRAW)
  }

  get vertexCount() {
    return 6
  }
}

export const HorizontalGridShader = (gl: WebGLRenderingContext) =>
  new Shader(
    gl,
    `
      precision lowp float;
      attribute vec4 aVertexPosition;
      uniform mat4 uProjectionMatrix;
      varying vec4 vPosition;

      void main() {
        gl_Position = uProjectionMatrix * aVertexPosition;
        vPosition = aVertexPosition;
      }
    `,
    `
      precision lowp float;
      uniform vec4 uColor;
      uniform vec4 uHighlightedColor;
      uniform vec4 uLaneColors[12];
      uniform float uHeight;
      varying vec4 vPosition;

      void main() {
        float screenHeight = uHeight * 128.0;
        float modY = mod(screenHeight - vPosition.y, uHeight * 12.0);
        float lineWidth = 1.0;

        if (modY < uHeight - lineWidth) {
          gl_FragColor = uLaneColors[0];
        } else if (modY < uHeight) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 2.0 - lineWidth) {
          gl_FragColor = uLaneColors[1];
        } else if (modY < uHeight * 2.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 3.0 - lineWidth) {
          gl_FragColor = uLaneColors[2];
        } else if (modY < uHeight * 3.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 4.0 - lineWidth) {
          gl_FragColor = uLaneColors[3];
        } else if (modY < uHeight * 4.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 5.0 - lineWidth) {
          gl_FragColor = uLaneColors[4];
        } else if (modY < uHeight * 5.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 6.0 - lineWidth) {
          gl_FragColor = uLaneColors[5];
        } else if (modY < uHeight * 6.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 7.0 - lineWidth) {
          gl_FragColor = uLaneColors[6];
        } else if (modY < uHeight * 7.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 8.0 - lineWidth) {
          gl_FragColor = uLaneColors[7];
        } else if (modY < uHeight * 8.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 9.0 - lineWidth) {
          gl_FragColor = uLaneColors[8];
        } else if (modY < uHeight * 9.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 10.0 - lineWidth) {
          gl_FragColor = uLaneColors[9];
        } else if (modY < uHeight * 10.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 11.0 - lineWidth) {
          gl_FragColor = uLaneColors[10];
        } else if (modY < uHeight * 11.0) {
          gl_FragColor = uColor;
        } else if (modY < uHeight * 12.0 - lineWidth) {
          gl_FragColor = uLaneColors[11];
        } else if (modY < uHeight * 12.0) {
          gl_FragColor = uHighlightedColor;
        }
      }
    `,
    (program) => ({
      position: new Attrib(gl, program, "aVertexPosition", 2),
    }),
    (program) => ({
      projectionMatrix: uniformMat4(gl, program, "uProjectionMatrix"),
      color: uniformVec4(gl, program, "uColor"),
      highlightedColor: uniformVec4(gl, program, "uHighlightedColor"),
      laneColors: uniform(
        gl,
        program,
        "uLaneColors",
        new Float32Array(4 * 12),
        (gl, location, value) => gl.uniform4fv(location, value),
      ),
      height: uniformFloat(gl, program, "uHeight"),
    }),
    (gl) => new HorizontalGridBuffer(gl),
  )
