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
