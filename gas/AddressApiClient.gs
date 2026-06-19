function AddressApiClient_lookupAddressByPostalCode(postalCode) {
  return PostalCodeClient_lookupZip(postalCode);
}

function AddressApiClient_fillOutputRows(sheet) {
  return AddressApiClient_fillRows(sheet, 2, Math.max(sheet.getLastRow() - 1, 0), true);
}

function AddressApiClient_fillRows(sheet, startRow, rowCount, onlyOutputRows) {
  var sheetName = sheet.getName();
  if (!AddressApiClient_isFillableSheetName(sheetName)) {
    return { updated: 0, message: '個人_宛名_様_表面、法人_宛名_御中_表面、法人_宛名_様_表面、個人_差出人_裏面、法人_差出人_裏面 シートで実行してください。' };
  }
  if (rowCount <= 0) return { updated: 0, message: '処理対象行がありません。' };

  var headerMap = SheetRepository_headerMap(sheet);
  var values = sheet.getRange(startRow, 1, rowCount, sheet.getLastColumn()).getValues();
  var updated = 0;
  var skipped = 0;
  var errors = 0;
  for (var i = 0; i < values.length; i += 1) {
    var rowNumber = startRow + i;
    if (rowNumber <= 1) continue;
    var row = AddressApiClient_rowObject_(values[i], headerMap);
    if (onlyOutputRows && !AddressApiClient_isOutputTarget_(sheetName, row)) {
      skipped += 1;
      continue;
    }
    try {
      var result = AddressApiClient_fillOneRow_(sheet, rowNumber, row);
      if (result.updated) updated += 1;
      else skipped += 1;
    } catch (err) {
      errors += 1;
      SheetRepository_setRowObject(sheet, rowNumber, AddressApiClient_errorUpdates_(sheetName, err.message));
      LoggerService_addressLog(sheetName, rowNumber, AddressNormalizer_getPostalCode(row), 'ERROR', 0, err.message);
    }
    Utilities.sleep(150);
  }

  return {
    updated: updated,
    skipped: skipped,
    errors: errors,
    message: '住所補完: 更新 ' + updated + '件 / スキップ ' + skipped + '件 / エラー ' + errors + '件'
  };
}

function AddressApiClient_isFillableSheetName(sheetName) {
  return sheetName === ELS.SHEETS.PERSONAL
    || sheetName === ELS.SHEETS.ORG
    || sheetName === ELS.SHEETS.ORG_PERSON
    || sheetName === ELS.SHEETS.SENDER
    || sheetName === ELS.SHEETS.SENDER_ORG;
}

function AddressApiClient_isOutputTarget_(sheetName, row) {
  if (sheetName === ELS.SHEETS.SENDER || sheetName === ELS.SHEETS.SENDER_ORG) return SheetRepository_truthy(row['使用']);
  return SheetRepository_truthy(row['出力']);
}

function AddressApiClient_fillOneRow_(sheet, rowNumber, row) {
  var postalCode = AddressNormalizer_normalizePostalCodeSearch(AddressNormalizer_getPostalCode(row));

  if (!postalCode) {
    LoggerService_addressLog(sheet.getName(), rowNumber, postalCode, 'SKIP', 0, '郵便番号が空です。');
    return { updated: false };
  }

  var cacheKey = 'lookup:ZIP:' + postalCode;
  var useCache = Config_bool(Config_getSetting('useCache', 'TRUE'), true);
  var cached = useCache ? CacheService.getScriptCache().get(cacheKey) : null;
  var apiResponse = cached ? JSON.parse(cached) : AddressApiClient_lookupAddressByPostalCode(postalCode);
  if (useCache && !cached) {
    CacheService.getScriptCache().put(cacheKey, JSON.stringify(apiResponse), 21600);
  }

  var normalized = AddressNormalizer_normalizeLookupResult(postalCode, apiResponse);
  SheetRepository_setRowObject(sheet, rowNumber, normalized.updates);
  LoggerService_addressLog(sheet.getName(), rowNumber, postalCode, normalized.ok ? 'OK' : 'WARN', normalized.count, normalized.message);
  return { updated: true };
}

function AddressApiClient_rowObject_(rowValues, headerMap) {
  var obj = {};
  var keys = Object.keys(headerMap);
  for (var i = 0; i < keys.length; i += 1) {
    obj[keys[i]] = rowValues[headerMap[keys[i]] - 1];
  }
  return obj;
}

function AddressApiClient_errorUpdates_(sheetName, message) {
  if (sheetName === ELS.SHEETS.SENDER) {
    return { '備考': message };
  }
  if (sheetName === ELS.SHEETS.SENDER_ORG) {
    return {
      'ステータス': ELS.ADDRESS_STATUS.ERROR,
      'メモ': message
    };
  }
  return {
    'ステータス': ELS.ADDRESS_STATUS.ERROR,
    'メモ': message
  };
}
