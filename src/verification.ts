const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digits = "23456789";
export function newCode(previous = "", random = Math.random) {
  const pick = (pool: string) => pool[Math.floor(random() * pool.length)];
  const chars = [
    pick(letters),
    pick(digits),
    ...Array.from({ length: 3 }, () => pick(letters + digits)),
  ];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  // Even a deterministic random source must not repeat the previous challenge.
  if (chars.join("") === previous) {
    const pool = digits.includes(chars[0]) ? digits : letters;
    chars[0] = pool[(pool.indexOf(chars[0]) + 1) % pool.length];
  }
  return chars.join("");
}
export function matchesCode(input: string, code: string) {
  return /^[a-zA-Z2-9]{5}$/.test(input) && input.toUpperCase() === code;
}
export const errors = [
  "您可能是一台印表機。",
  "系統懷疑您不是人類。",
  "您的人工智慧程度似乎過高。",
];
