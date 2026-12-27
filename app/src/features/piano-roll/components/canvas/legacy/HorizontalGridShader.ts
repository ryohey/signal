import { rectToTriangles } from "@ryohey/webgl-react"
import {
  Attrib,
  Shader,
  uniformFloat,
  uniformMat4,
  uniformVec4,
} from "@ryohey/webgl-react/legacy"
import type { Rect } from "@signal-app/geometry"
import { uniform } from "../../../../../gl/legacyUniform"
import { pixelCoordinates, pixelRatioUniform } from "../../../../../gl/pixels"
import { gridRow } from "../shaders/gridRow"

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
      precision highp float;
      attribute vec4 aVertexPosition;
      uniform mat4 projectionMatrix;
      void main() {
        gl_Position = projectionMatrix * aVertexPosition;
      }
    `,
    `
      precision highp float;
      uniform vec4 uColor;
      uniform vec4 uHighlightedColor;
      uniform vec4 uLaneColors[12];
      uniform float height;
      uniform mat4 projectionMatrix;
      ${pixelCoordinates}

      void main() {
        ${gridRow}
        if (y - top < strokeWidth(1.0)) {
          gl_FragColor = lane == 11 ? uHighlightedColor : uColor;
        } else {
          for (int i = 0; i < 12; i++) {
            if (i == lane) gl_FragColor = uLaneColors[i];
          }
        }
      }
    `,
    (program) => ({
      position: new Attrib(gl, program, "aVertexPosition", 2),
    }),
    (program) => ({
      pixelRatio: uniform(
        gl,
        program,
        "pixelRatio",
        1,
        pixelRatioUniform.upload,
      ),
      projectionMatrix: uniformMat4(gl, program, "projectionMatrix"),
      color: uniformVec4(gl, program, "uColor"),
      highlightedColor: uniformVec4(gl, program, "uHighlightedColor"),
      laneColors: uniform(
        gl,
        program,
        "uLaneColors",
        new Float32Array(4 * 12),
        (gl, location, value) => gl.uniform4fv(location, value),
      ),
      height: uniformFloat(gl, program, "height"),
    }),
    (gl) => new HorizontalGridBuffer(gl),
  )
