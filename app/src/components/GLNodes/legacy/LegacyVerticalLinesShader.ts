import {
  Attrib,
  Shader,
  uniformFloat,
  uniformMat4,
  uniformVec4,
} from "@ryohey/webgl-react/legacy"
import { uniform } from "../../../gl/legacyUniform"
import { pixelRatioUniform } from "../../../gl/pixels"
import { verticalLineVertex } from "../VerticalLinesShader"

export const LegacyVerticalLinesShader = (gl: WebGLRenderingContext) =>
  new Shader(
    gl,
    `
      precision highp float;
      attribute vec3 vertex;
      ${verticalLineVertex}
      void main() {
        setLinePosition(vertex.xy, vertex.z);
      }
    `,
    `
      precision highp float;
      uniform vec4 color;
      void main() {
        gl_FragColor = color;
      }
    `,
    (program) => ({ vertex: new Attrib(gl, program, "vertex", 3) }),
    (program) => ({
      projectionMatrix: uniformMat4(gl, program, "projectionMatrix"),
      pixelRatio: uniform(
        gl,
        program,
        "pixelRatio",
        1,
        pixelRatioUniform.upload,
      ),
      height: uniformFloat(gl, program, "height"),
      lineWidth: uniformFloat(gl, program, "lineWidth"),
      color: uniformVec4(gl, program, "color"),
    }),
    (gl) => ({
      buffers: { vertex: gl.createBuffer() },
      vertexCount: 0,
      update(xs: number[]) {
        // WebGL 1 lacks instancing. Repeat each line's x for all six vertices.
        const vertices = new Float32Array(xs.length * 18)
        xs.forEach((x, i) => {
          vertices.set([0, 0, x, 1, 0, x, 0, 1, x], i * 18)
          vertices.set([1, 0, x, 1, 1, x, 0, 1, x], i * 18 + 9)
        })
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.vertex)
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW)
        this.vertexCount = xs.length * 6
      },
    }),
  )
