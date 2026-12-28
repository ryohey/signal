import { useRenderer } from "@ryohey/webgl-react"
import { useEffect, useState } from "react"

/**
 * Loads an image into a WebGL texture on the current renderer.
 * Returns null until the image has loaded, and deletes the texture on unmount.
 */
export function useTexture(src: string): WebGLTexture | null {
  const renderer = useRenderer()
  const [texture, setTexture] = useState<WebGLTexture | null>(null)

  useEffect(() => {
    const gl = renderer.gl

    // The texture loads asynchronously, so keep it in the effect scope for
    // cleanup and delete it on arrival if the effect is already disposed.
    let loadedTexture: WebGLTexture | null = null
    let disposed = false

    createTexture(gl, src)
      .then((texture) => {
        if (disposed) {
          gl.deleteTexture(texture)
          return
        }
        loadedTexture = texture
        setTexture(texture)
      })
      .catch((e) => {
        // Also happens when the page is left while the image loads
        console.warn("Failed to load a texture:", e)
      })

    return () => {
      disposed = true
      if (loadedTexture) {
        gl.deleteTexture(loadedTexture)
      }
      setTexture(null)
    }
  }, [renderer.gl, src])

  return texture
}

// WebGL 1 has mipmaps only for textures whose sides are powers of two
function resizeToPowerOfTwo(image: HTMLImageElement) {
  const canvas = document.createElement("canvas")
  canvas.width = 2 ** Math.floor(Math.log2(image.naturalWidth))
  canvas.height = 2 ** Math.floor(Math.log2(image.naturalHeight))
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function createTexture(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  src: string,
) {
  // Try once more in case the network was interrupted
  const image = await loadImage(src).catch(() => loadImage(src))
  const source =
    gl instanceof WebGL2RenderingContext ? image : resizeToPowerOfTwo(image)

  const texture = gl.createTexture()
  if (!texture) {
    throw new Error("Failed to create texture")
  }

  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  )

  return texture
}
