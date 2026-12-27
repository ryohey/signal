import {
  type Buffer,
  rectToTriangles,
  Shader,
  uniformFloat,
  uniformMat4,
  uniformVec4,
  type VertexArray,
} from "@ryohey/webgl-react"
import type { Rect } from "@signal-app/geometry"
import { isEqual } from "lodash-es"
import { pixelCoordinates, pixelRatioUniform } from "../../../../../gl/pixels"
import { gridRow } from "./gridRow"

export class HorizontalGridBuffer implements Buffer<Rect, "position"> {
  constructor(readonly vertexArray: VertexArray<"position">) {}

  update(rect: Rect) {
    const positions = rectToTriangles(rect)
    this.vertexArray.updateBuffer("position", new Float32Array(positions))
  }

  get vertexCount() {
    return 6
  }
}

export const HorizontalGridShader = (gl: WebGL2RenderingContext) =>
  new Shader(
    gl,
    `#version 300 es
      precision highp float;

      uniform mat4 projectionMatrix;
      in vec4 position;
      void main() {
        gl_Position = projectionMatrix * position;
      }
    `,
    `#version 300 es
      precision highp float;

      uniform vec4 color;
      uniform vec4 highlightedColor;
      uniform vec4 laneColors[12];
      uniform float height;

      out vec4 outColor;
      uniform mat4 projectionMatrix;
      ${pixelCoordinates}

      void main() {
        ${gridRow}
        if (y - top < strokeWidth(1.0)) {
          outColor = lane == 11 ? highlightedColor : color;
        } else {
          outColor = laneColors[lane];
        }
      }
    `,
    {
      position: { size: 2, type: gl.FLOAT },
    },
    {
      pixelRatio: pixelRatioUniform,
      projectionMatrix: uniformMat4(),
      color: uniformVec4(),
      highlightedColor: uniformVec4(),
      laneColors: {
        initialValue: new Float32Array(4 * 12),
        isEqual,
        upload: (gl, loc, value) => gl.uniform4fv(loc, value, 0, 4 * 12),
      },
      height: uniformFloat(),
    },
    (vertexArray) => new HorizontalGridBuffer(vertexArray),
  )
