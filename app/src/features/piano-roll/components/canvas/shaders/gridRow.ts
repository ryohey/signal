// Work from the nearest row boundary. Comparing the fragment center with
// the snapped boundary avoids assigning a half-pixel tie to both rows.
export const gridRow = `
  float y = pixelRatio.y - gl_FragCoord.y;
  float origin = toPixels(projectionMatrix[3]).y;
  float pitch = -projectionMatrix[1].y * pixelRatio.y * 0.5 * height;
  float row = floor((y - origin) / pitch + 0.5);
  float top = floor(origin + row * pitch + 0.5);
  if (y < top) {
    row -= 1.0;
    top = floor(origin + row * pitch + 0.5);
  }
  // MIDI note 127 is at the top. The B lane has the octave divider.
  int lane = int(mod(127.0 - row, 12.0));
`
