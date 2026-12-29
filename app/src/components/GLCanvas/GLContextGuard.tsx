import { useRenderer } from "@ryohey/webgl-react"
import {
  Component,
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useLayoutEffect,
  useState,
} from "react"

type GL = WebGLRenderingContext | WebGL2RenderingContext

/**
 * Nothing can be created on a lost context, so a component that mounts between
 * the loss and its event throws. Without this, React would remove the whole app.
 */
class LostContextBoundary extends Component<
  PropsWithChildren<{ gl: GL }>,
  { error: unknown }
> {
  override state: { error: unknown } = { error: null }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  override render(): ReactNode {
    const { error } = this.state
    if (error === null) {
      return this.props.children
    }
    if (this.props.gl.isContextLost()) {
      return null
    }
    throw error
  }
}

/**
 * Removes what is drawn on a canvas while its WebGL context is lost, and mounts
 * it again once the browser has restored the context. Browsers take contexts
 * away when the graphics driver restarts, when memory runs out, or while the
 * page is in the background. Shaders, buffers and textures are gone after that.
 */
export const GLContextGuard: FC<PropsWithChildren> = ({ children }) => {
  const { gl } = useRenderer()
  const [isLost, setLost] = useState(() => gl.isContextLost())
  // Mounts everything again even if React handles both events in one render
  const [generation, setGeneration] = useState(0)

  useLayoutEffect(() => {
    const { canvas } = gl
    const onLost = (e: Event) => {
      // The browser only restores the context if the default is prevented
      e.preventDefault()
      setLost(true)
    }
    const onRestored = () => {
      setLost(false)
      setGeneration((n) => n + 1)
    }
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
    }
  }, [gl])

  if (isLost) {
    return null
  }
  return (
    <LostContextBoundary key={generation} gl={gl}>
      {children}
    </LostContextBoundary>
  )
}
