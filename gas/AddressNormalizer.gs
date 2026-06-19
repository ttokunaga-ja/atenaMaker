function AddressNormalizer_normalizeLookupResult(inputCode, response) {
  var addresses = AddressNormalizer_flattenAddresses_(response && response.addresses);
  var first = addresses.length ? addresses[0] : null;
  if (!first) {
    return {
      ok: false,
      status: ELS.ADDRESS_STATUS.NEED_REVIEW,
      count: 0,
      message: '住所候補が見つかりませんでした。',
      updates: {
        'ステータス': ELS.ADDRESS_STATUS.NEED_REVIEW,
        'メモ': '住所候補が見つかりませんでした。'
      }
    };
  }

  var zip = AddressNormalizer_normalizeZipCode_(first.zip_code || inputCode);
  var status = addresses.length === 1 ? ELS.ADDRESS_STATUS.OK : ELS.ADDRESS_STATUS.NEED_REVIEW;
  var message = status === ELS.ADDRESS_STATUS.OK ? '住所を補完しました。' : '複数候補があります。内容を確認してください。';
  var updates = {
    'ステータス': status,
    'メモ': status === ELS.ADDRESS_STATUS.OK ? '' : message
  };
  AddressNormalizer_setIfPresent_(updates, '郵便番号', zip);
  AddressNormalizer_setIfPresent_(updates, '都道府県', first.pref_name);
  AddressNormalizer_setIfPresent_(updates, '市区町村', first.city_name);
  AddressNormalizer_setIfPresent_(updates, '町域', first.town_name);
  AddressNormalizer_setIfPresent_(updates, '番地以降', first.block_name);
  AddressNormalizer_setIfPresent_(updates, '建物名等', first.other_name);
  AddressNormalizer_setIfPresent_(updates, '建物名・部屋番号', first.other_name);

  var count = response && response.count !== undefined ? response.count : addresses.length;
  return {
    ok: true,
    status: updates['ステータス'],
    count: count,
    message: message,
    updates: updates,
    raw: first
  };
}

function AddressNormalizer_buildPersonalPrintFields(row) {
  var address = AddressNormalizer_buildAddressLinesFromRow_(row, '建物名・部屋番号');
  return {
    zip: AddressNormalizer_resolvePrintZip(row, ELS.SHEETS.PERSONAL),
    displayName: AddressNormalizer_buildPersonalDisplayName_(row['氏名']),
    addressLine1: AddressNormalizer_toAddressText(address[0]),
    addressLine2: AddressNormalizer_toAddressText(address[1]),
    addressLine3: AddressNormalizer_toAddressText(address[2]),
    addressLine4: ''
  };
}

function AddressNormalizer_buildOrgPrintFields(row) {
  var address = AddressNormalizer_buildAddressLinesFromRow_(row, '建物名等');
  return {
    zip: AddressNormalizer_resolvePrintZip(row, ELS.SHEETS.ORG),
    displayName: AddressNormalizer_buildOrgDisplayName_(row['法人名・団体名'], row['部署名']),
    addressLine1: AddressNormalizer_toAddressText(address[0]),
    addressLine2: AddressNormalizer_toAddressText(address[1]),
    addressLine3: AddressNormalizer_toAddressText(address[2]),
    addressLine4: ''
  };
}

function AddressNormalizer_buildOrgPersonPrintFields(row) {
  var address = AddressNormalizer_buildAddressLinesFromRow_(row, '建物名等');
  return {
    zip: AddressNormalizer_resolvePrintZip(row, ELS.SHEETS.ORG_PERSON),
    displayName: AddressNormalizer_buildPersonalDisplayName_(row['担当者名']),
    recipientTitle: AddressNormalizer_toAddressText(row['役職名']),
    addressLine1: AddressNormalizer_toAddressText(address[0]),
    addressLine2: AddressNormalizer_toAddressText(address[1]),
    addressLine3: AddressNormalizer_toAddressText(row['法人名・団体名']),
    addressLine4: AddressNormalizer_toAddressText(row['部署名'])
  };
}

function AddressNormalizer_buildSenderPrintFields(row) {
  return AddressNormalizer_buildSenderPersonalPrintFields(row);
}

function AddressNormalizer_buildSenderPersonalPrintFields(row) {
  var address = AddressNormalizer_buildSenderAddressLines_(row, ['建物名・部屋番号', '建物名等']);
  return {
    zip: AddressNormalizer_resolvePrintZip(row, ELS.SHEETS.SENDER),
    displayName: AddressNormalizer_firstText_(row, ['氏名', '氏名・法人名']),
    addressLine1: AddressNormalizer_toAddressText(address[0]),
    addressLine2: AddressNormalizer_toAddressText(address[1]),
    addressLine3: AddressNormalizer_toAddressText(address[2]),
    addressLine4: AddressNormalizer_toAddressText(address[3])
  };
}

function AddressNormalizer_buildSenderOrgPrintFields(row) {
  var address = AddressNormalizer_buildAddressLinesFromRow_(row, '建物名等');
  var personName = AddressNormalizer_toAddressText(row['担当者名']);
  var orgName = AddressNormalizer_toAddressText(row['法人名・団体名']);
  var department = AddressNormalizer_toAddressText(row['部署名']);
  var useOrgAsSenderName = !personName;
  return {
    zip: AddressNormalizer_resolvePrintZip(row, ELS.SHEETS.SENDER_ORG),
    displayName: useOrgAsSenderName ? AddressNormalizer_join_([orgName, department], ' ') : personName,
    recipientTitle: useOrgAsSenderName ? '' : AddressNormalizer_toAddressText(row['役職名']),
    addressLine1: AddressNormalizer_toAddressText(address[0]),
    addressLine2: AddressNormalizer_toAddressText(address[1]),
    addressLine3: useOrgAsSenderName ? '' : orgName,
    addressLine4: useOrgAsSenderName ? '' : department
  };
}

function AddressNormalizer_toAddressText(text) {
  return String(text || '').trim();
}

function AddressNormalizer_toVerticalText(text) {
  var value = String(text || '').trim();
  if (!value) return '';
  return AddressNormalizer_toVerticalAddressNotation_(value).replace(/\s+/g, '');
}

function AddressNormalizer_toVerticalDisplayText(text) {
  var value = String(text || '').trim().replace(/\s+/g, ' ');
  if (!value) return '';
  return AddressNormalizer_toVerticalAddressNotation_(value);
}

function AddressNormalizer_getPostalCode(row) {
  return AddressNormalizer_toAddressText(row['郵便番号'] || row['住所コード'] || row['入力コード']);
}

function AddressNormalizer_normalizePostalCodeSearch(code) {
  var value = AddressNormalizer_toAddressText(code);
  var digits = AddressNormalizer_zipDigits_(value);
  if (/^[0-9０-９-]+$/.test(value) && digits.length === 7) return digits;
  return value;
}

function AddressNormalizer_resolvePrintZip(row, sheetName) {
  var code = AddressNormalizer_getPostalCode(row);
  var normalized = AddressNormalizer_normalizePostalCodeSearch(code);
  if (/^\d{7}$/.test(normalized)) return AddressNormalizer_normalizeZipCode_(normalized);
  return '';
}

function AddressNormalizer_normalizeZipCode_(value) {
  var digits = String(value || '').replace(/[^\d]/g, '');
  if (digits.length === 7) return digits.slice(0, 3) + '-' + digits.slice(3);
  return String(value || '').trim();
}

function AddressNormalizer_zipDigits_(value) {
  return String(value || '')
    .replace(/[０-９]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    })
    .replace(/[^\d]/g, '');
}

function AddressNormalizer_toVerticalAddressNotation_(value) {
  var text = AddressNormalizer_toHalfWidthDigits_(value);
  text = text.replace(/[-－‐‑‒–—―−ーｰ─━]/g, '｜');
  text = text.replace(/[0-9]/g, function (ch) {
    return AddressNormalizer_toKanjiDigit_(ch);
  });
  text = text.replace(/[A-Za-z]/g, function (ch) {
    return String.fromCharCode(ch.charCodeAt(0) + 0xFEE0);
  });
  return text;
}

function AddressNormalizer_toHalfWidthDigits_(value) {
  return String(value || '').replace(/[０-９]/g, function (ch) {
    return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
  });
}

function AddressNormalizer_toKanjiDigit_(digit) {
  var map = {
    '0': '〇',
    '1': '一',
    '2': '二',
    '3': '三',
    '4': '四',
    '5': '五',
    '6': '六',
    '7': '七',
    '8': '八',
    '9': '九'
  };
  return map[String(digit)] || String(digit);
}

function AddressNormalizer_buildPersonalDisplayName_(name) {
  var value = String(name || '').trim();
  return value ? value + ' 様' : '';
}

function AddressNormalizer_buildOrgDisplayName_(orgName, department) {
  var org = String(orgName || '').trim();
  var dept = String(department || '').trim();
  if (!org && !dept) return '';
  return AddressNormalizer_join_([org, dept], ' ') + ' 御中';
}

function AddressNormalizer_buildOrgPersonCompanyLine_(orgName, department) {
  return AddressNormalizer_join_([orgName, department], ' ');
}

function AddressNormalizer_buildAddressLinesFromRow_(row, buildingKey) {
  return [
    AddressNormalizer_join_([row['都道府県'], row['市区町村'], row['町域'], row['番地以降']]),
    AddressNormalizer_join_([row[buildingKey]]),
    ''
  ];
}

function AddressNormalizer_buildSenderAddressLines_(row, buildingKeys) {
  return [
    AddressNormalizer_join_([row['都道府県'], row['市区町村'], row['町域'], row['番地以降']]),
    AddressNormalizer_firstText_(row, buildingKeys),
    AddressNormalizer_firstText_(row, ['住所補足1', '住所補足']),
    AddressNormalizer_firstText_(row, ['住所補足2'])
  ];
}

function AddressNormalizer_flattenAddresses_(addresses) {
  if (!addresses) return [];
  var out = [];
  for (var i = 0; i < addresses.length; i += 1) {
    if (Array.isArray(addresses[i])) {
      for (var j = 0; j < addresses[i].length; j += 1) out.push(addresses[i][j]);
    } else {
      out.push(addresses[i]);
    }
  }
  return out;
}

function AddressNormalizer_setIfPresent_(obj, key, value) {
  var text = AddressNormalizer_toAddressText(value);
  if (text) obj[key] = text;
}

function AddressNormalizer_join_(parts, separator) {
  var sep = separator === undefined ? '' : separator;
  var clean = [];
  for (var i = 0; i < parts.length; i += 1) {
    var value = String(parts[i] || '').trim();
    if (value) clean.push(value);
  }
  return clean.join(sep);
}

function AddressNormalizer_firstText_(row, keys) {
  for (var i = 0; i < keys.length; i += 1) {
    var value = AddressNormalizer_toAddressText(row && row[keys[i]]);
    if (value) return value;
  }
  return '';
}

function AddressNormalizer_toFullWidthAscii_(value) {
  return String(value || '').replace(/[A-Za-z0-9]/g, function (ch) {
    return String.fromCharCode(ch.charCodeAt(0) + 0xFEE0);
  });
}
