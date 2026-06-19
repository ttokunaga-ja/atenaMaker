function Menu_onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('封筒ラベル')
    .addItem('印刷する', 'Menu_printFromSettings')
    .addItem('住所補完：選択行', 'Menu_fillSelectedRows')
    .addSeparator()
    .addItem('初期セットアップ', 'EnvelopeLabelSystem_setup')
    .addItem('自動住所補完を有効化', 'Menu_installTriggers')
    .addToUi();
}

function Menu_printFromSettings() {
  var result = JobService_printFromSettings();
  SpreadsheetApp.getUi().alert(result.message + '\n' + result.urls.join('\n'));
}

function Menu_fillSelectedRows() {
  var ss = Config_getSpreadsheet();
  var sheet = ss.getActiveSheet();
  var range = sheet.getActiveRange();
  if (!range) {
    SpreadsheetApp.getUi().alert('選択範囲がありません。');
    return;
  }
  var result = AddressApiClient_fillRows(sheet, range.getRow(), range.getNumRows(), false);
  SpreadsheetApp.getUi().alert(result.message);
}

function Menu_fillTargetRows() {
  var ss = Config_getSpreadsheet();
  var sheet = ss.getActiveSheet();
  var result = AddressApiClient_fillOutputRows(sheet);
  SpreadsheetApp.getUi().alert(result.message);
}

function Menu_installTriggers() {
  var result = EnvelopeLabelSystem_installTriggers();
  SpreadsheetApp.getUi().alert(result.message);
}

function Menu_createOutputJob() {
  Menu_printFromSettings();
}

function Menu_runSelectedJob() {
  var ss = Config_getSpreadsheet();
  var sheet = ss.getActiveSheet();
  if (sheet.getName() !== ELS.SHEETS.LOG) {
    SpreadsheetApp.getUi().alert('ログ シートで実行する印刷ジョブ行を選択してください。');
    return;
  }
  var row = sheet.getActiveRange().getRow();
  if (row <= 1) {
    SpreadsheetApp.getUi().alert('ヘッダー行ではなくジョブ行を選択してください。');
    return;
  }
  var result = JobService_runJobAtRow(row);
  SpreadsheetApp.getUi().alert(result.message);
}
