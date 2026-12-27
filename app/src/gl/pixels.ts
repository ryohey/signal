// Read the actual buffer at draw time. Canvas dimensions are integers even
// when CSS size * DPR is fractional, and may change without a DPR change.
export const pixelRatioUniform = {
  initialValue: 1,
  isEqual: () => false,
  upload: (
    gl: WebGLRenderingContext,
    location: WebGLUniformLocation,
    ratio: number,
  ) =>
    gl.uniform3f(
      location,
      gl.drawingBufferWidth,
      gl.drawingBufferHeight,
      ratio,
    ),
}

export const pixelCoordinates = `
  uniform vec3 pixelRatio; // buffer width, buffer height, device pixel ratio

  vec2 toPixels(vec4 clip) {
    return (clip.xy * vec2(0.5, -0.5) + 0.5) * pixelRatio.xy;
  }

  vec2 toClip(vec2 pixels) {
    return (pixels / pixelRatio.xy - 0.5) * vec2(2.0, -2.0);
  }

  float strokeWidth(float cssWidth) {
    return max(1.0, floor(cssWidth * pixelRatio.z + 0.5));
  }
`
