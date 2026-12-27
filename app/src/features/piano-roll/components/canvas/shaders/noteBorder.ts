import { pixelCoordinates } from "@ryohey/webgl-react"

// Keep each note's own fill color in a single draw call. Snap both ends
// independently so adjacent notes share the same tick and lane boundaries.
export const noteVertex = `
  ${pixelCoordinates}
  uniform mat4 projectionMatrix;

  vec4 notePosition(vec4 rect, vec2 corner) {
    vec2 start = floor(toPixels(projectionMatrix * vec4(rect.xy, 0.0, 1.0)) + 0.5);
    vec2 end = floor(toPixels(projectionMatrix * vec4(rect.xy + rect.zw, 0.0, 1.0)) + 0.5);
    vBounds = vec4(start, end);
    return vec4(toClip(mix(start, end, corner)), 0.0, 1.0);
  }
`

export const noteFragment = `
  ${pixelCoordinates}

  bool isNoteBorder() {
    vec2 pixel = vec2(gl_FragCoord.x, pixelRatio.y - gl_FragCoord.y);
    vec2 distanceToEdge = min(pixel - vBounds.xy, vBounds.zw - pixel);
    return min(distanceToEdge.x, distanceToEdge.y) < strokeWidth(1.0);
  }
`
