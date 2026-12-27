import { Uniform } from "@ryohey/webgl-react/legacy"

type Property<T> = ConstructorParameters<typeof Uniform<T>>[3]

/**
 * A uniform of a type that webgl-react has no function for in WebGL 1.
 * It is uploaded for every draw, so it can also bind a texture.
 */
export const uniform = <T>(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  name: string,
  initialValue: T,
  upload: (
    gl: WebGLRenderingContext,
    location: WebGLUniformLocation,
    value: T,
  ) => void,
) => {
  const property = { value: initialValue, isDirty: true, mark: () => {} }
  // the class of the property is not exported
  return new Uniform<T>(
    gl,
    program,
    name,
    property as unknown as Property<T>,
    upload,
  )
}
