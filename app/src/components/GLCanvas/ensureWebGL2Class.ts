// Firefox does not define this class when WebGL 2 is turned off. webgl-react
// compares contexts with it to choose the WebGL 1 shaders, which then throws
// and removes the whole app. No context is an instance of this empty class.
if (!("WebGL2RenderingContext" in globalThis)) {
  Object.defineProperty(globalThis, "WebGL2RenderingContext", {
    value: class WebGL2RenderingContext {},
    configurable: true,
    writable: true,
  })
}

export {}
