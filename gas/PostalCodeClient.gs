function PostalCodeClient_lookupZip(inputCode) {
  var code = AddressNormalizer_normalizePostalCodeSearch(inputCode);
  if (!/^\d{7}$/.test(code)) throw new Error('郵便番号は7桁で入力してください。');

  try {
    return PostalCodeClient_lookupZipcoda_(code);
  } catch (primaryErr) {
    try {
      return PostalCodeClient_lookupMizumoto_(code);
    } catch (fallbackErr) {
      throw new Error('郵便番号API error: ' + primaryErr.message + ' / fallback: ' + fallbackErr.message);
    }
  }
}

function PostalCodeClient_lookupZipcoda_(code) {
  var url = ELS.POSTAL_CODE.ZIPCODA_URL + '?zipcode=' + encodeURIComponent(code);
  var response = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });
  var status = response.getResponseCode();
  var body = response.getContentText();
  if (status < 200 || status >= 300) {
    throw new Error('ZIPCODA API error: HTTP ' + status + ' ' + body);
  }
  return PostalCodeClient_normalizeZipcodaResponse_(JSON.parse(body));
}

function PostalCodeClient_lookupMizumoto_(code) {
  var url = ELS.POSTAL_CODE.MIZUMOTO_BASE_URL + '/'
    + encodeURIComponent(code.slice(0, 3)) + '/'
    + encodeURIComponent(code.slice(3)) + '.json';
  var response = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });
  var status = response.getResponseCode();
  var body = response.getContentText();
  if (status < 200 || status >= 300) {
    throw new Error('Mizumoto zipcode API error: HTTP ' + status + ' ' + body);
  }
  return PostalCodeClient_normalizeMizumotoResponse_(JSON.parse(body));
}

function PostalCodeClient_normalizeZipcodaResponse_(parsed) {
  if (!parsed) return PostalCodeClient_toLookupResponse_([]);
  if (parsed.status && parsed.status !== 200) {
    throw new Error('ZIPCODA API error: ' + (parsed.message || parsed.status));
  }

  var items = parsed.items || [];
  var addresses = [];
  for (var i = 0; i < items.length; i += 1) {
    var components = items[i].components || [];
    addresses.push({
      zip_code: items[i].zipcode,
      pref_name: items[i].pref || components[0],
      city_name: components[1],
      town_name: PostalCodeClient_cleanTown_(components[2]),
      block_name: '',
      other_name: ''
    });
  }
  return PostalCodeClient_toLookupResponse_(addresses);
}

function PostalCodeClient_normalizeMizumotoResponse_(parsed) {
  if (!parsed || !parsed.zip_code) return PostalCodeClient_toLookupResponse_([]);
  var address = parsed.address || [];
  return PostalCodeClient_toLookupResponse_([{
    zip_code: parsed.zip_code,
    pref_name: address[0],
    city_name: address[1],
    town_name: PostalCodeClient_cleanTown_(address[2]),
    block_name: '',
    other_name: ''
  }]);
}

function PostalCodeClient_toLookupResponse_(addresses) {
  return {
    count: addresses.length,
    searchtype: 'zipcode',
    addresses: addresses
  };
}

function PostalCodeClient_cleanTown_(town) {
  return String(town || '').replace(/（.*?）/g, '').trim();
}
