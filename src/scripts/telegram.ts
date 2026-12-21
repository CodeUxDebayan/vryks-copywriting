/* The telegram desk's verdict on a message: ten words, and none of the banned ones. */
export function verdict(text: string, banned: string[]) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const n = words.length;
  const low = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ')} `;
  const hit = banned.find((b) => low.includes(` ${b.toLowerCase()} `) || low.includes(` ${b.toLowerCase()}s `));
  const text_ = !n ? ''
    : hit ? `We can't transmit "${hit}". Nobody at the other end would know what it meant.`
    : n < 10 ? `${n} word${n === 1 ? '' : 's'}. Room to spare.`
    : n === 10 ? 'Ten words. Send it.'
    : `${n} words. You're paying for ${n - 10} you don't need. STOP.`;
  return { words, text: text_ };
}
