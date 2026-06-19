function LoggerService_log(source, level, message) {
  var text = '[' + level + '] ' + source + ': ' + message;
  console.log(text);
  if (!Config_isDebugMode()) return;
  try {
    LoggerService_addressLog(source, '', '', level, '', message);
  } catch (err) {
    console.log('LoggerService failed: ' + err.message);
  }
}

function LoggerService_addressLog(sheetName, rowNumber, postalCode, result, count, message) {
  var ss = Config_getSpreadsheet();
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.LOG);
  SheetRepository_appendObject(sheet, ELS.HEADERS.LOG, {
    'ログ種別': '住所補完',
    '実行日時': new Date(),
    '対象シート': sheetName,
    '行番号': rowNumber,
    '郵便番号': postalCode,
    '結果': result,
    '候補数': count,
    'メッセージ': message
  });
}
