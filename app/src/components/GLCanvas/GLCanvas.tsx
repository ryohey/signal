import { GLCanvas as BaseGLCanvas } from "@ryohey/webgl-react"
import type { ComponentProps, FC } from "react"
import "./ensureWebGL2Class"
import { GLContextGuard } from "./GLContextGuard"

/** The canvas of webgl-react that also survives the loss of its context */
export const GLCanvas: FC<ComponentProps<typeof BaseGLCanvas>> = ({
  children,
  ...props
}) => (
  <BaseGLCanvas {...props}>
    <GLContextGuard>{children}</GLContextGuard>
  </BaseGLCanvas>
)
