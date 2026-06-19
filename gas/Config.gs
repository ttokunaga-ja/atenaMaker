function Config_getSpreadsheet() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  var props = PropertiesService.getScriptProperties();
  var spreadsheetId = props.getProperty(ELS.SCRIPT_PROP.MASTER_SPREADSHEET_ID);
  if (!spreadsheetId) {
    throw new Error('アクティブなスプレッドシートがなく、MASTER_SPREADSHEET_ID も未設定です。');
  }
  return SpreadsheetApp.openById(spreadsheetId);
}

function Config_getSettings() {
  var ss = Config_getSpreadsheet();
  var sheet = ss.getSheetByName(ELS.SHEETS.SETTINGS);
  var config = {};
  for (var i = 0; i < ELS.DEFAULT_SETTINGS.length; i += 1) {
    config[ELS.DEFAULT_SETTINGS[i][0]] = ELS.DEFAULT_SETTINGS[i][1];
  }
  if (!sheet || sheet.getLastRow() < 2) return config;
  var map = SheetRepository_headerMap(sheet);
  var keyCol = map['key'] || 1;
  var valueCol = map['value'] || 2;
  var categoryCol = map['区分'] || 0;
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), valueCol)).getValues();
  for (var r = 0; r < values.length; r += 1) {
    var category = categoryCol ? String(values[r][categoryCol - 1] || '').trim() : '';
    if (category === 'テンプレート設定') continue;
    var key = String(values[r][keyCol - 1] || '').trim();
    if (key) config[key] = values[r][valueCol - 1];
  }
  return config;
}

function Config_getSetting(key, defaultValue) {
  var settings = Config_getSettings();
  if (Object.prototype.hasOwnProperty.call(settings, key)) return settings[key];
  return defaultValue;
}

function Config_setSetting(key, value) {
  var ss = Config_getSpreadsheet();
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.SETTINGS);
  SheetRepository_ensureHeaders(sheet, ELS.HEADERS.SETTINGS);
  var map = SheetRepository_headerMap(sheet);
  var categoryCol = map['区分'] || 0;
  var keyCol = map['key'] || 1;
  var valueCol = map['value'] || 2;
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    var values = sheet.getRange(2, 1, lastRow - 1, Math.max(sheet.getLastColumn(), valueCol)).getValues();
    for (var i = 0; i < values.length; i += 1) {
      var category = categoryCol ? String(values[i][categoryCol - 1] || '').trim() : '';
      if (category === 'テンプレート設定') continue;
      var rowKey = String(values[i][keyCol - 1] || '').trim();
      var legacyKey = keyCol === 1 ? '' : String(values[i][0] || '').trim();
      if (rowKey === key || legacyKey === key) {
        sheet.getRange(i + 2, valueCol).setValue(value);
        return;
      }
    }
  }
  var row = [];
  for (var c = 0; c < ELS.HEADERS.SETTINGS.length; c += 1) row.push('');
  if (categoryCol) row[categoryCol - 1] = '基本';
  row[keyCol - 1] = key;
  row[valueCol - 1] = value;
  sheet.appendRow(row);
}

function Config_bool(value, defaultValue) {
  if (value === true || value === false) return value;
  if (value === null || value === undefined || value === '') return !!defaultValue;
  var text = String(value).trim().toUpperCase();
  return text === 'TRUE' || text === '1' || text === 'YES' || text === 'Y';
}

function Config_getDefaultFont() {
  return String(Config_getSetting('defaultFont', 'Noto Serif JP') || 'Noto Serif JP');
}

function Config_isDebugMode() {
  return Config_bool(Config_getSetting('debugMode', 'FALSE'), false);
}
