import { rectToTriangleBounds, rectToTriangles } from "@ryohey/webgl-react"
import {
  Attrib,
  Shader,
  uniformMat4,
  uniformVec4,
} from "@ryohey/webgl-react/legacy"
import type { Rect } from "@signal-app/geometry"
import { uniform } from "../../../../../gl/legacyUniform"
import type { INoteLabelData } from "../shaders/NoteLabelShader"

const VERTICES = 6
const UNIT_RECT = rectToTriangles({ x: 0, y: 0, width: 1, height: 1 })

class NoteLabelBuffer {
  readonly buffers: {
    position: WebGLBuffer
    bounds: WebGLBuffer
    label: WebGLBuffer
  }

  private _vertexCount = 0

  constructor(private readonly gl: WebGLRenderingContext) {
    this.buffers = {
      position: gl.createBuffer(),
      bounds: gl.createBuffer(),
      label: gl.createBuffer(),
    }
  }

  update(rects: (Rect & INoteLabelData)[]) {
    this.upload(
      this.buffers.position,
      rects.flatMap(() => UNIT_RECT),
    )
    this.upload(this.buffers.bounds, rects.flatMap(rectToTriangleBounds))
    this.upload(
      this.buffers.label,
      rects.flatMap(({ noteNumber, isSelected }) =>
        Array(VERTICES)
          .fill([noteNumber, isSelected ? 1 : 0])
          .flat(),
      ),
    )
    this._vertexCount = rects.length * VERTICES
  }

  private upload(buffer: WebGLBuffer, data: number[]) {
    const gl = this.gl
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW)
  }

  get vertexCount() {
    return this._vertexCount
  }
}

// The same as ../shaders/NoteLabelShader, without instancing
export const NoteLabelShader = (gl: WebGLRenderingContext) =>
  new Shader(
    gl,
    `
      precision highp float;

      attribute vec4 aPosition;
      attribute vec4 aBounds; // x, y, width, height
      attribute vec2 aLabel; // [noteNumber, isSelected]

      uniform mat4 uProjectionMatrix;

      varying vec2 vUV;
      varying float vIsSelected;
      varying float vDrawX;
      varying float vClipBoundsR;

      void main() {
        const float scale = 0.7;
        const float border = 1.0;
        const vec2 atlasSize = vec2(16.0, 8.0); // columns, rows
        // Calculate label size (3 glyphs width, scaled)
        vec2 size = vec2(aBounds.w * 3.0, aBounds.w) * scale;
        // Center vertically, add border offset
        vec2 offset = vec2(border, border + (aBounds.w - size.y) * 0.5);
        vec2 labelPos = aPosition.xy * size + aBounds.xy + offset;
        gl_Position = uProjectionMatrix * vec4(labelPos, aPosition.zw);

        // Calculate clip bounds
        vec2 rectRB = aBounds.xy + aBounds.zw;
        vClipBoundsR = (uProjectionMatrix * vec4(rectRB, 0.0, 1.0)).x;
        vDrawX = gl_Position.x;

        // Calculate atlas UV
        float col = mod(aLabel.x, atlasSize.x);
        float row = floor(aLabel.x / atlasSize.x);
        vUV = (vec2(col, row) + aPosition.xy) / atlasSize;

        vIsSelected = aLabel.y;
      }
    `,
    `
      precision mediump float;

      varying vec2 vUV;
      varying float vIsSelected;
      varying float vDrawX;
      varying float vClipBoundsR;

      uniform sampler2D uFont;
      uniform vec4 uColor;
      uniform vec4 uSelectedColor;

      void main() {
        // Clip if out of bounds
        if (vDrawX > vClipBoundsR) {
          discard;
        }

        // Sample font atlas
        float alpha = smoothstep(0.3, 0.7, texture2D(uFont, vUV).a);
        vec4 color = mix(uColor, uSelectedColor, vIsSelected);
        gl_FragColor = vec4(color.rgb, alpha * color.a);
      }
    `,
    (program) => ({
      position: new Attrib(gl, program, "aPosition", 2),
      bounds: new Attrib(gl, program, "aBounds", 4),
      label: new Attrib(gl, program, "aLabel", 2),
    }),
    (program) => ({
      u_font: uniform<WebGLTexture | null>(
        gl,
        program,
        "uFont",
        null,
        (gl, location, value) => {
          gl.activeTexture(gl.TEXTURE0)
          gl.bindTexture(gl.TEXTURE_2D, value)
          gl.uniform1i(location, 0)
        },
      ),
      projectionMatrix: uniformMat4(gl, program, "uProjectionMatrix"),
      color: uniformVec4(gl, program, "uColor"),
      selectedColor: uniformVec4(gl, program, "uSelectedColor"),
    }),
    (gl) => new NoteLabelBuffer(gl),
  )
