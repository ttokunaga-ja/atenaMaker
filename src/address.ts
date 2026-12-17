const digits = "〇一二三四五六七八九";
const byDigit = (text: string) =>
  text.replace(/[0-9０-９]/gu, (n) => digits[Number(n.normalize("NFKC"))]);

// Keep identifiers digit-for-digit. Only 丁目 is read as a quantity.
function chome(text: string) {
  const n = Number(text.normalize("NFKC"));
  if (n < 10 || n > 99 || text.length !== 2) return byDigit(text);
  return (
    (n < 20 ? "" : digits[Math.floor(n / 10)]) +
    "十" +
    (n % 10 ? digits[n % 10] : "")
  );
}

export function verticalAddress(text: string) {
  return text
    .replace(/(?<=[0-9０-９])[-‐‑‒–—―−－﹣ーｰ](?=[0-9０-９])/gu, "―")
    .replace(/[0-9０-９]+/gu, (token, index) =>
      text.startsWith("丁目", index + token.length)
        ? chome(token)
        : byDigit(token),
    );
}
