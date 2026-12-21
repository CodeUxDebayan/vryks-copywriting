/** Seeded jagged outline for torn paper, as a clip-path polygon (percent units). */
export function torn(seed: number, jag = 1.6, step = 4) {
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: string[] = [];
  for (let x = 0; x <= 100; x += step) pts.push(`${x}% ${(r() * jag).toFixed(2)}%`);
  for (let y = 0; y <= 100; y += step) pts.push(`${(100 - r() * jag).toFixed(2)}% ${y}%`);
  for (let x = 100; x >= 0; x -= step) pts.push(`${x}% ${(100 - r() * jag).toFixed(2)}%`);
  for (let y = 100; y >= 0; y -= step) pts.push(`${(r() * jag).toFixed(2)}% ${y}%`);
  return `polygon(${pts.join(',')})`;
}
