import { useTheme } from "@emotion/react"
import { GLNode, useRenderer, useTransform } from "@ryohey/webgl-react"
import type { Rect } from "@signal-app/geometry"
import Color from "color"
import { type FC, useEffect, useState } from "react"
import fontAtlas from "../../../../assets/font-atlas.png"
import { colorToVec4 } from "../../../../gl/color"
import { type INoteLabelData, NoteLabelShader } from "./shaders/NoteLabelShader"

export interface NoteLabelProps {
  rects: (Rect & INoteLabelData)[]
  zIndex?: number
}

export const NoteLabels: FC<NoteLabelProps> = ({ rects, zIndex = 0 }) => {
  const renderer = useRenderer()
  const [texture, setTexture] = useState<WebGLTexture | null>(null)
  const projectionMatrix = useTransform()

  useEffect(() => {
    const gl = renderer.gl

    if (!(gl instanceof WebGL2RenderingContext)) {
      return
    }

    // The texture loads asynchronously, so keep it in the effect scope for
    // cleanup and delete it on arrival if the effect is already disposed.
    let loadedTexture: WebGLTexture | null = null
    let disposed = false

    createTexture(gl, fontAtlas).then((texture) => {
      if (disposed) {
        gl.deleteTexture(texture)
        return
      }
      loadedTexture = texture
      setTexture(texture)
    })

    return () => {
      disposed = true
      if (loadedTexture) {
        gl.deleteTexture(loadedTexture)
      }
      setTexture(null)
    }
  }, [renderer.gl])

  const theme = useTheme()
  const color = colorToVec4(Color(theme.onSurfaceColor))
  const selectedColor = theme.isLightContent
    ? colorToVec4(Color(theme.backgroundColor))
    : colorToVec4(Color(theme.textColor))

  if (!texture) {
    return null
  }

  return (
    <GLNode
      shader={NoteLabelShader}
      buffer={rects}
      zIndex={zIndex}
      uniforms={{
        u_font: texture,
        projectionMatrix,
        color,
        selectedColor,
      }}
    />
  )
}

async function createTexture(gl: WebGL2RenderingContext, src: string) {
  const image = new Image()
  image.src = src
  await image.decode()

  const texture = gl.createTexture()
  if (!texture) {
    throw new Error("Failed to create texture")
  }

  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  )

  return texture
}
