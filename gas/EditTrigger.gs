function EditTrigger_handleEdit(e) {
  if (!e || !e.range) return { updated: 0, message: '編集イベントがありません。' };

  var range = e.range;
  var sheet = range.getSheet();
  if (sheet && sheet.getName() === ELS.SHEETS.PRINT_SETTINGS) {
    return JobService_handlePrintSettingsEdit(e);
  }
  if (!sheet || !AddressApiClient_isFillableSheetName(sheet.getName())) {
    return { updated: 0, message: '住所補完対象外のシートです。' };
  }

  var headerMap = SheetRepository_headerMap(sheet);
  var postalCodeCol = headerMap['郵便番号'];
  if (!postalCodeCol) return { updated: 0, message: '郵便番号列がありません。' };

  var startCol = range.getColumn();
  var endCol = startCol + range.getNumColumns() - 1;
  if (postalCodeCol < startCol || postalCodeCol > endCol) {
    return { updated: 0, message: '郵便番号列以外の編集です。' };
  }

  var startRow = Math.max(range.getRow(), 2);
  var endRow = range.getRow() + range.getNumRows() - 1;
  if (endRow < 2) return { updated: 0, message: 'ヘッダー行は補完しません。' };

  return AddressApiClient_fillRows(sheet, startRow, endRow - startRow + 1, false);
}
