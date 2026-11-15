/* Recover dark hair detail before the halftone renderer applies its contrast cutoff.
   Coordinates are relative to the source photo, so the adjustment follows every crop. */
window.OMNIRA_PORTRAIT_TONE = (luminance, photoX, photoY, pixels, width, pixelX, pixelY) => {
  const smooth = (low, high, value) => {
    const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
    return t * t * (3 - 2 * t);
  };
  const distance = ((photoX - 0.54) / 0.16) ** 2 + ((photoY - 0.13) / 0.095) ** 2;
  const crown = (1 - smooth(0.20, 1.15, distance)) * (1 - smooth(0.15, 0.21, photoY));
  // Lift only the naturally lighter strands; keep the deep hair shadows dark.
  const strands = smooth(0.04, 0.12, luminance);
  let tone = luminance + 0.28 * crown * strands;
  // Only lift actual hair pixels next to the black background, not an artificial outline.
  if (pixels && distance < 1.35 && photoY < 0.205 && luminance > 0.025) {
    const height = pixels.length / (width * 4);
    const radius = Math.max(2, Math.round(width * 0.004));
    let darkest = luminance;
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) {
      const x = Math.max(0, Math.min(width - 1, pixelX + dx * radius));
      const y = Math.max(0, Math.min(height - 1, pixelY + dy * radius));
      const index = (y * width + x) * 4;
      darkest = Math.min(darkest, (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 765);
    }
    const edge = (1 - smooth(0.018, 0.04, darkest))
      * smooth(0.025, 0.055, luminance)
      * (1 - smooth(0.17, 0.205, photoY));
    tone += Math.max(0, 0.49 - tone) * edge;
  }
  return Math.min(1, tone);
};
