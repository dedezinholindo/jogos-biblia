export function normalize(str) {
  return String(str ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\p{P}/gu, "")
    .trim()
    .replace(/\s+/g, " ");
}
