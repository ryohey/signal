import {
  type InstancedBuffer,
  rectToTriangles,
  Shader,
  uniformFloat,
  uniformMat4,
  uniformVec4,
  type VertexArray,
} from "@ryohey/webgl-react"
import { pixelCoordinates, pixelRatioUniform } from "../../gl/pixels"

class VerticalLinesBuffer
  implements InstancedBuffer<number[], "position" | "x">
{
  private _instanceCount: number = 0

  constructor(readonly vertexArray: VertexArray<"position" | "x">) {
    this.vertexArray.updateBuffer(
      "position",
      new Float32Array(rectToTriangles({ x: 0, y: 0, width: 1, height: 1 })),
    )
  }

  update(xArray: number[]) {
    this.vertexArray.updateBuffer("x", new Float32Array(xArray))
    this._instanceCount = xArray.length
  }

  get vertexCount() {
    return 6
  }

  get instanceCount() {
    return this._instanceCount
  }
}

export const verticalLineVertex = `
    uniform mat4 projectionMatrix;
    uniform float height;
    uniform float lineWidth;

    ${pixelCoordinates}

    void setLinePosition(vec2 corner, float lineX) {
      gl_Position = projectionMatrix * vec4(lineX, corner.y * height, 0.0, 1.0);
      vec2 pixel = toPixels(gl_Position);
      pixel.x = floor(pixel.x + 0.5) + corner.x * strokeWidth(lineWidth);
      gl_Position.xy = toClip(pixel);
    }
`

export const VerticalLinesShader = (gl: WebGL2RenderingContext) =>
  new Shader(
    gl,
    `#version 300 es
    precision highp float;
    layout (location = 0) in vec4 position;
    layout (location = 1) in float x;
    ${verticalLineVertex}
    void main() {
      setLinePosition(position.xy, x);
    }
    `,
    `#version 300 es
    precision highp float;
    uniform vec4 color;
    out vec4 outColor;

    void main() {
      outColor = color;
    }
    `,
    {
      position: { size: 2, type: gl.FLOAT },
      x: { size: 1, type: gl.FLOAT, divisor: 1 },
    },
    {
      pixelRatio: pixelRatioUniform,
      projectionMatrix: uniformMat4(),
      color: uniformVec4(),
      height: uniformFloat(),
      lineWidth: uniformFloat(),
    },
    (gl) => new VerticalLinesBuffer(gl),
  )
