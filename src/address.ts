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

export function verticalAddress(text: string, building = false) {
  return text.replace(
    /[0-9０-９]+(?:[-‐‑‒–—―−－﹣ーｰの][0-9０-９]+)*/gu,
    (token, index) => {
      const before = text.slice(0, index),
        after = text.slice(index + token.length);
      if (
        /[a-zA-ZＡ-Ｚａ-ｚ]$/u.test(before) ||
        /^[a-zA-ZＡ-Ｚａ-ｚ]/u.test(after)
      )
        return token;
      if (after.startsWith("丁目")) return chome(token);
      const numbered = /^(?:番地|番|号室|号|階|室|棟|条|線)/u.test(after);
      const trailingRoom =
        !after &&
        (/(?:ビル|マンション|ハイツ|コーポ|タワー|棟|階|館|\s)$/u.test(
          before,
        ) ||
          !before ||
          /[-－]/u.test(token));
      if (
        !numbered &&
        (building
          ? !trailingRoom
          : after.length > 0 && !/^[　 、,]/u.test(after))
      )
        return token;
      return byDigit(token).replace(/[-‐‑‒–—―−－﹣ーｰ]/gu, "―");
    },
  );
}
