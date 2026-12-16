export type Address = [prefecture: string, municipality: string, town: string];

export type PostalDictionary = {
  date: string;
  addresses: Record<string, Address[]>;
};

export function findAddresses(
  dictionary: PostalDictionary,
  zip: string,
): Address[] {
  return /^\d{7}$/.test(zip) ? (dictionary.addresses[zip] ?? []) : [];
}

let dictionaryRequest: Promise<PostalDictionary> | undefined;

export function loadPostalDictionary(): Promise<PostalDictionary> {
  dictionaryRequest ??= fetch(`${import.meta.env.BASE_URL}postal.json`)
    .then((response) => {
      if (!response.ok) throw new Error("郵便番号辞書を取得できませんでした。");
      return response.json() as Promise<PostalDictionary>;
    })
    .catch((error) => {
      dictionaryRequest = undefined;
      throw error;
    });

  return dictionaryRequest;
}

const postalCodes = new WeakMap<PostalDictionary, string[]>();

export function suggestPostalCodes(
  dictionary: PostalDictionary,
  prefix: string,
) {
  if (!/^\d{1,6}$/.test(prefix)) return [];
  let codes = postalCodes.get(dictionary);
  if (!codes) {
    codes = Object.keys(dictionary.addresses).sort();
    postalCodes.set(dictionary, codes);
  }
  // Find the first possible match without scanning the national dictionary on each keystroke.
  let start = 0,
    end = codes.length;
  while (start < end) {
    const mid = Math.floor((start + end) / 2);
    if (codes[mid] < prefix) start = mid + 1;
    else end = mid;
  }
  return codes
    .slice(start, start + 5)
    .filter((code) => code.startsWith(prefix))
    .map((code) => {
      const addresses = dictionary.addresses[code];
      return {
        code,
        address: addresses[0].join("") + (addresses.length > 1 ? " ほか" : ""),
      };
    });
}
