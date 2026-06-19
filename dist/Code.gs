// ===== Constants.gs =====
var ELS = ELS || {};

ELS.VERSION = '0.1.0';

ELS.SHEETS = {
  README: 'README',
  SETTINGS: '設定',
  PRINT_SETTINGS: '印刷',
  SENDER: '個人_差出人_裏面',
  SENDER_ORG: '法人_差出人_裏面',
  PERSONAL: '個人_宛名_様_表面',
  ORG: '法人_宛名_御中_表面',
  ORG_PERSON: '法人_宛名_様_表面',
  LOG: 'ログ',
  ADDRESS_LOG: 'ログ',
  JOBS: 'ログ',
  CONSTANTS: '非表示_定数'
};

ELS.HEADERS = {
  SETTINGS: ['区分', 'key', 'value', '説明', '封筒', '用途', '封筒サイズ'],
  PRINT_SETTINGS: ['項目', '選択', '説明'],
  SENDER: ['使用', '氏名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名・部屋番号', '電話番号', '備考'],
  SENDER_ORG: ['使用', '法人名・団体名', '部署名', '役職名', '担当者名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
  PERSONAL: ['出力', '氏名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名・部屋番号', 'ステータス', 'メモ'],
  ORG: ['出力', '法人名・団体名', '部署名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
  ORG_PERSON: ['出力', '法人名・団体名', '部署名', '役職名', '担当者名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
  ADDRESS_LOG: ['実行日時', '対象シート', '行番号', '郵便番号', '結果', '候補数', 'メッセージ'],
  JOBS: ['jobId', '対象', '宛先種別', 'templateId', 'テンプレート選択', 'ステータス', 'PDF_URL', '作成日時', '実行日時', 'メモ'],
  LOG: ['ログ種別', '実行日時', '対象シート', '行番号', '郵便番号', '結果', '候補数', 'メッセージ', 'jobId', '対象', '宛先種別', 'templateId', 'テンプレート選択', 'ステータス', 'PDF_URL', '作成日時', 'メモ'],
  CONSTANTS: ['key', 'value', '説明']
};

ELS.PERSONAL_COLUMN_WIDTHS = {
  '出力': 50,
  '氏名': 100,
  '郵便番号': 100,
  '都道府県': 100,
  '市区町村': 100,
  '町域': 100,
  '番地以降': 150,
  '建物名・部屋番号': 200,
  'ステータス': 100,
  'メモ': 200
};

ELS.DEFAULT_SETTINGS = [
  ['rootFolderId', '', 'EnvelopeLabelSystem の Drive ルートフォルダ ID'],
  ['outputRootFolderId', '', 'PDF 出力ルートフォルダ ID'],
  ['useCache', 'TRUE', 'API 結果を CacheService に保存する'],
  ['defaultFont', 'Noto Serif JP', '印刷用フォント'],
  ['pdfPaperSize', 'A4', 'PDF 用紙サイズ'],
  ['debugMode', 'FALSE', '詳細ログを有効化する']
];

ELS.ENVELOPE_SIZE_CHOICES = [
  ['長形3号', 'NAGA3'],
  ['洋形長3号', 'YONAGA3'],
  ['角形2号', 'KAKU2']
];

ELS.TEMPLATE_CHOICES = ELS.ENVELOPE_SIZE_CHOICES;

ELS.PRINT_TARGET_CHOICES = [
  ['個人宛名（個人_宛名_様_表面）', ELS.SHEETS.PERSONAL],
  ['法人宛名（法人_宛名_御中_表面）', ELS.SHEETS.ORG],
  ['法人担当者宛名（法人_宛名_様_表面）', ELS.SHEETS.ORG_PERSON],
  ['個人差出人（個人_差出人_裏面）', ELS.SHEETS.SENDER],
  ['法人差出人（法人_差出人_裏面）', ELS.SHEETS.SENDER_ORG]
];

ELS.LEGACY_SHEET_NAMES = {
  SENDER: ['差出人設定'],
  SENDER_ORG: ['差出人法人'],
  PERSONAL: ['個人_様'],
  ORG: ['法人_御中'],
  ORG_PERSON: ['法人_様'],
  ADDRESS_LOG: ['住所補完ログ'],
  JOBS: ['出力ジョブ']
};

ELS.SHEET_ORDER = [
  ELS.SHEETS.PRINT_SETTINGS,
  ELS.SHEETS.PERSONAL,
  ELS.SHEETS.ORG_PERSON,
  ELS.SHEETS.ORG,
  ELS.SHEETS.SENDER,
  ELS.SHEETS.SENDER_ORG,
  ELS.SHEETS.SETTINGS,
  ELS.SHEETS.LOG
];

ELS.DEFAULT_TEMPLATES = [
  ['FRONT_NAGA3', '長形3号', '表面', '120x235mm', '長形3号封筒 表面 宛名直接印刷'],
  ['BACK_NAGA3', '長形3号', '裏面', '120x235mm', '長形3号封筒 裏面 差出人直接印刷'],
  ['FRONT_YONAGA3', '洋形長3号', '表面', '235x120mm', '洋形長3号封筒 表面 宛名直接印刷'],
  ['BACK_YONAGA3', '洋形長3号', '裏面', '235x120mm', '洋形長3号封筒 裏面 差出人直接印刷'],
  ['FRONT_KAKU2', '角形2号', '表面', '240x332mm', '角形2号封筒 表面 宛名直接印刷'],
  ['BACK_KAKU2', '角形2号', '裏面', '240x332mm', '角形2号封筒 裏面 差出人直接印刷']
];

ELS.JOB_STATUS = {
  PENDING: '未実行',
  RUNNING: '実行中',
  DONE: '完了',
  ERROR: 'エラー'
};

ELS.MANAGED_SHEET_NAMES = [
  ELS.SHEETS.README,
  ELS.SHEETS.SETTINGS,
  ELS.SHEETS.PRINT_SETTINGS,
  ELS.SHEETS.SENDER,
  ELS.SHEETS.SENDER_ORG,
  ELS.SHEETS.PERSONAL,
  ELS.SHEETS.ORG,
  ELS.SHEETS.ORG_PERSON,
  ELS.SHEETS.LOG,
  ELS.SHEETS.CONSTANTS
];

ELS.ADDRESS_STATUS = {
  OK: 'OK',
  NEED_REVIEW: '要確認',
  ERROR: 'エラー'
};

ELS.SCRIPT_PROP = {
  MASTER_SPREADSHEET_ID: 'MASTER_SPREADSHEET_ID'
};

ELS.POSTAL_CODE = {
  ZIPCODA_URL: 'https://zipcoda.net/api/',
  MIZUMOTO_BASE_URL: 'https://mizumotok.github.io/zipcode/api'
};

ELS.MM_TO_PX = 3.78;

// ===== Code.gs =====
function onOpen() {
  Menu_onOpen();
}

function EnvelopeLabelSystem_setup() {
  return Setup_initializeSystem();
}

function EnvelopeLabelSystem_runSelfTest() {
  return TestRunner_run();
}

function EnvelopeLabelSystem_syncColumnWidths() {
  var ss = Config_getSpreadsheet();
  Setup_syncInputColumnWidths(ss);
  return { message: 'Input column widths synced from 個人_宛名_様_表面.' };
}

function EnvelopeLabelSystem_setupPrintSettings() {
  var ss = Config_getSpreadsheet();
  Setup_initializePrintSettings(ss);
  return { message: 'Print settings initialized.' };
}

function EnvelopeLabelSystem_print() {
  return JobService_printFromSettings();
}

function EnvelopeLabelSystem_installTriggers() {
  var ss = Config_getSpreadsheet();
  Setup_applyValidation(ss);
  Setup_applyInputFormatting(ss);
  var printSheet = ss.getSheetByName(ELS.SHEETS.PRINT_SETTINGS);
  if (printSheet) Setup_applyPrintSettingsValidation_(printSheet);
  Setup_ensureInstallableTriggers(ss);
  return { message: 'Auto address completion trigger installed.' };
}

function EnvelopeLabelSystem_onEdit(e) {
  return EditTrigger_handleEdit(e);
}

// ===== EditTrigger.gs =====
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

// ===== Menu.gs =====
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

// ===== Config.gs =====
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

// ===== SheetRepository.gs =====
function SheetRepository_getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (sheet) return sheet;
  return ss.insertSheet(name);
}

function SheetRepository_ensureHeaders(sheet, headers) {
  if (!headers || !headers.length) return;
  if (sheet.getMaxColumns() < headers.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  }
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#e8f0fe')
    .setWrap(true);
  sheet.setFrozenRows(1);
}

function SheetRepository_headerMap(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var map = {};
  for (var i = 0; i < headers.length; i += 1) {
    var name = String(headers[i] || '').trim();
    if (name) map[name] = i + 1;
  }
  return map;
}

function SheetRepository_readObjects(sheet) {
  var map = SheetRepository_headerMap(sheet);
  var headers = Object.keys(map);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2 || headers.length === 0) return [];
  var lastCol = sheet.getLastColumn();
  var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var rows = [];
  for (var r = 0; r < values.length; r += 1) {
    var obj = { _row: r + 2 };
    for (var h = 0; h < headers.length; h += 1) {
      var key = headers[h];
      obj[key] = values[r][map[key] - 1];
    }
    if (SheetRepository_rowHasMeaningfulValue_(obj, headers)) rows.push(obj);
  }
  return rows;
}

function SheetRepository_rowHasMeaningfulValue_(row, headers) {
  for (var i = 0; i < headers.length; i += 1) {
    var value = row[headers[i]];
    if (value === false) continue;
    if (SheetRepository_hasUsableValue_(value)) return true;
  }
  return false;
}

function SheetRepository_setRowObject(sheet, row, updates) {
  var map = SheetRepository_headerMap(sheet);
  var keys = Object.keys(updates);
  for (var i = 0; i < keys.length; i += 1) {
    var key = keys[i];
    if (map[key]) sheet.getRange(row, map[key]).setValue(updates[key]);
  }
}

function SheetRepository_appendObject(sheet, headers, obj) {
  SheetRepository_ensureHeaders(sheet, headers);
  var row = [];
  for (var i = 0; i < headers.length; i += 1) {
    row.push(Object.prototype.hasOwnProperty.call(obj, headers[i]) ? obj[headers[i]] : '');
  }
  sheet.appendRow(row);
  return sheet.getLastRow();
}

function SheetRepository_clearAndWrite(sheet, headers, rows) {
  SheetRepository_clearSheet(sheet);
  SheetRepository_resizeColumns_(sheet, headers.length);
  SheetRepository_ensureHeaders(sheet, headers);
  if (rows && rows.length) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
  sheet.autoResizeColumns(1, headers.length);
}

function SheetRepository_clearSheet(sheet) {
  sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getMaxColumns()).clearDataValidations();
  sheet.clear();
}

function SheetRepository_rewriteWithHeaders(sheet, headers, aliases) {
  var existing = SheetRepository_readObjects(sheet);
  var rows = [];
  for (var r = 0; r < existing.length; r += 1) {
    var row = [];
    for (var c = 0; c < headers.length; c += 1) {
      row.push(SheetRepository_valueForHeader_(existing[r], headers[c], aliases || {}));
    }
    rows.push(row);
  }
  SheetRepository_clearAndWrite(sheet, headers, rows);
}

function SheetRepository_valueForHeader_(row, header, aliases) {
  var alias = aliases[header];
  if (typeof alias === 'function') return alias(row);
  if (SheetRepository_hasUsableValue_(row[header])) return row[header];
  if (!alias) return '';
  for (var i = 0; i < alias.length; i += 1) {
    var value = row[alias[i]];
    if (SheetRepository_hasUsableValue_(value)) return value;
  }
  return '';
}

function SheetRepository_hasUsableValue_(value) {
  return value !== undefined && value !== null && value !== '';
}

function SheetRepository_resizeColumns_(sheet, width) {
  if (sheet.getMaxColumns() < width) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), width - sheet.getMaxColumns());
  }
  if (sheet.getMaxColumns() > width) {
    sheet.deleteColumns(width + 1, sheet.getMaxColumns() - width);
  }
}

function SheetRepository_truthy(value) {
  if (value === true) return true;
  if (typeof value === 'number') return value !== 0;
  var text = String(value || '').trim().toUpperCase();
  return text === 'TRUE' || text === 'YES' || text === 'Y' || text === '1' || text === '出力';
}

function SheetRepository_applyCheckboxes(sheet, headerName) {
  var map = SheetRepository_headerMap(sheet);
  if (!map[headerName]) return;
  var maxRows = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, map[headerName], maxRows, 1).insertCheckboxes();
}

function SheetRepository_applyTextFormat(sheet, headerName) {
  var map = SheetRepository_headerMap(sheet);
  if (!map[headerName]) return;
  var maxRows = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, map[headerName], maxRows, 1).setNumberFormat('@');
}

// ===== Setup.gs =====
function Setup_initializeSystem() {
  var ss = Config_getSpreadsheet();
  PropertiesService.getScriptProperties().setProperty(ELS.SCRIPT_PROP.MASTER_SPREADSHEET_ID, ss.getId());

  var folders = DriveOutputService_ensureFolderStructure();
  Setup_initializeSheets(ss);
  Setup_ensureInstallableTriggers(ss);
  Setup_writeFolderSettings(folders);

  try {
    DriveApp.getFileById(ss.getId()).moveTo(folders.root);
  } catch (err) {
    LoggerService_log('Setup_initializeSystem', 'WARN', 'Spreadsheet move skipped: ' + err.message);
  }

  return {
    spreadsheetId: ss.getId(),
    rootFolderId: folders.root.getId(),
    message: 'EnvelopeLabelSystem setup completed.'
  };
}

function Setup_initializeSheets(ss) {
  Setup_initializeReadme(ss);
  Setup_initializeSettings(ss);
  Setup_initializePrintSettings(ss);
  Setup_initializeSender(ss);
  Setup_initializeRecipients(ss);
  Setup_initializeLogs(ss);
  Setup_initializeConstants(ss);
  Setup_applyValidation(ss);
  Setup_applyInputFormatting(ss);
  Setup_syncInputColumnWidths(ss);
  Setup_removeObsoleteSheets(ss);
  Setup_removeEmptyDefaultSheets(ss);
  Setup_applySheetOrder(ss);
}

function Setup_initializeReadme(ss) {
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.README);
  SheetRepository_clearSheet(sheet);
  var rows = [
    ['項目', '内容'],
    ['使い方', '1. 差出人と宛先を入力 → 2. 印刷でプルダウンを選択 → 3. 印刷するにチェック → 4. PDF_URLを開く'],
    ['注意', '郵便番号からは基本的に町域まで補完します。番地以降は手入力してください。'],
    ['注意', 'templateIdやログの印刷ジョブを手入力する必要はありません。'],
    ['注意', '詳細なテンプレート情報は設定シートに統合しています。通常は印刷シートだけで操作します。'],
    ['注意', '印刷時は倍率100%・用紙サイズA4で確認してください。'],
    ['バージョン', ELS.VERSION]
  ];
  sheet.getRange(1, 1, rows.length, 2).setValues(rows);
  sheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#e8f0fe');
  sheet.autoResizeColumns(1, 2);
}

function Setup_initializeSettings(ss) {
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.SETTINGS);
  var existing = Setup_readGeneralSettings_(sheet);
  var templates = Setup_readTemplateSettingsFromSettings_(sheet);
  if (!templates.length) templates = Setup_readTemplateSettingsFromLegacySheet_(ss.getSheetByName('テンプレート設定'));
  if (!templates.length) templates = Setup_defaultTemplateObjects_();
  var rows = [];
  for (var r = 0; r < ELS.DEFAULT_SETTINGS.length; r += 1) {
    var setting = ELS.DEFAULT_SETTINGS[r];
    var value = setting[1];
    if (Object.prototype.hasOwnProperty.call(existing, setting[0]) && existing[setting[0]] !== '') {
      value = existing[setting[0]];
    }
    rows.push(['基本', setting[0], value, setting[2], '', '', '']);
  }
  rows = rows.concat(Setup_templateRowsForSettings_(templates));
  SheetRepository_clearAndWrite(sheet, ELS.HEADERS.SETTINGS, rows);
  Setup_formatSettingsSheet_(sheet);
}

function Setup_initializePrintSettings(ss) {
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.PRINT_SETTINGS);
  var existing = Setup_readPrintSettings_(ss.getSheetByName('印刷設定'));
  var current = Setup_readPrintSettings_(sheet);
  var currentKeys = Object.keys(current);
  for (var i = 0; i < currentKeys.length; i += 1) existing[currentKeys[i]] = current[currentKeys[i]];
  var selectedTarget = existing['印刷対象'] || ELS.PRINT_TARGET_CHOICES[0][0];
  selectedTarget = JobService_printTargetLabelFromSheet_(JobService_targetSheetFromSelection_(selectedTarget)) || ELS.PRINT_TARGET_CHOICES[0][0];
  var selectedTemplate = JobService_envelopeSizeLabelFromSelection_(existing['出力テンプレート']) || ELS.ENVELOPE_SIZE_CHOICES[0][0];

  SheetRepository_clearAndWrite(sheet, ELS.HEADERS.PRINT_SETTINGS, [
    ['印刷対象', selectedTarget, '印刷するシートを選びます。個人_宛名_様_表面・法人_宛名_御中_表面・法人_宛名_様_表面は宛名、個人_差出人_裏面・法人_差出人_裏面は差出人として印刷します。'],
    ['出力テンプレート', selectedTemplate, '封筒サイズだけを選びます。宛名・差出人はここでは選びません。'],
    ['印刷する', false, 'チェック済みの行だけでPDFを生成します。完了後に自動でオフになります。'],
    ['ステータス', '', '印刷結果が表示されます。'],
    ['PDF_URL', existing['PDF_URL'] || '', '生成されたPDFのリンクが表示されます。']
  ]);
  Setup_applyPrintSettingsValidation_(sheet);
  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(2, 250);
  sheet.setColumnWidth(3, 450);
}

function Setup_readPrintSettings_(sheet) {
  var settings = {};
  if (!sheet || sheet.getLastRow() < 2) return settings;
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), 2)).getValues();
  for (var i = 0; i < values.length; i += 1) {
    var key = String(values[i][0] || '').trim();
    if (key) settings[key] = values[i][1];
  }
  return settings;
}

function Setup_readGeneralSettings_(sheet) {
  var settings = {};
  if (!sheet || sheet.getLastRow() < 2) return settings;
  var map = SheetRepository_headerMap(sheet);
  var keyCol = map['key'] || 1;
  var valueCol = map['value'] || 2;
  var categoryCol = map['区分'] || 0;
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), valueCol)).getValues();
  for (var r = 0; r < values.length; r += 1) {
    var category = categoryCol ? String(values[r][categoryCol - 1] || '').trim() : '';
    if (category === 'テンプレート設定') continue;
    var key = String(values[r][keyCol - 1] || '').trim();
    if (key) settings[key] = values[r][valueCol - 1];
  }
  return settings;
}

function Setup_readTemplateSettingsFromSettings_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  var map = SheetRepository_headerMap(sheet);
  if (!map['区分']) return [];
  var rows = SheetRepository_readObjects(sheet);
  var templates = [];
  for (var i = 0; i < rows.length; i += 1) {
    if (String(rows[i]['区分'] || '').trim() !== 'テンプレート設定') continue;
    var templateId = String(rows[i]['key'] || rows[i]['templateId'] || '').trim();
    if (!templateId) continue;
    templates.push({
      templateId: templateId,
      envelopeName: rows[i]['封筒'],
      side: rows[i]['用途'],
      envelopeSize: rows[i]['封筒サイズ'],
      description: rows[i]['説明']
    });
  }
  return templates;
}

function Setup_readTemplateSettingsFromLegacySheet_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  var rows = SheetRepository_readObjects(sheet);
  var templates = [];
  for (var i = 0; i < rows.length; i += 1) {
    var templateId = String(rows[i]['templateId'] || '').trim();
    if (!templateId) continue;
    templates.push({
      templateId: templateId,
      envelopeName: rows[i]['封筒'],
      side: rows[i]['用途'],
      envelopeSize: rows[i]['封筒サイズ'],
      description: rows[i]['説明']
    });
  }
  return templates;
}

function Setup_defaultTemplateObjects_() {
  var templates = [];
  for (var i = 0; i < ELS.DEFAULT_TEMPLATES.length; i += 1) {
    templates.push({
      templateId: ELS.DEFAULT_TEMPLATES[i][0],
      envelopeName: ELS.DEFAULT_TEMPLATES[i][1],
      side: ELS.DEFAULT_TEMPLATES[i][2],
      envelopeSize: ELS.DEFAULT_TEMPLATES[i][3],
      description: ELS.DEFAULT_TEMPLATES[i][4]
    });
  }
  return templates;
}

function Setup_templateRowsForSettings_(templates) {
  var byId = {};
  for (var i = 0; i < templates.length; i += 1) {
    byId[String(templates[i].templateId)] = templates[i];
  }
  var rows = [];
  var seen = {};
  var defaults = Setup_defaultTemplateObjects_();
  for (var d = 0; d < defaults.length; d += 1) {
    var template = byId[defaults[d].templateId] || defaults[d];
    rows.push(Setup_templateSettingsRow_(template));
    seen[defaults[d].templateId] = true;
  }
  for (var t = 0; t < templates.length; t += 1) {
    if (seen[templates[t].templateId]) continue;
    rows.push(Setup_templateSettingsRow_(templates[t]));
  }
  return rows;
}

function Setup_templateSettingsRow_(template) {
  return [
    'テンプレート設定',
    template.templateId,
    '',
    template.description || '',
    template.envelopeName || '',
    template.side || '',
    template.envelopeSize || ''
  ];
}

function Setup_formatSettingsSheet_(sheet) {
  sheet.setColumnWidth(1, 140);
  sheet.setColumnWidth(2, 180);
  sheet.setColumnWidth(3, 180);
  sheet.setColumnWidth(4, 420);
  sheet.setColumnWidth(5, 120);
  sheet.setColumnWidth(6, 100);
  sheet.setColumnWidth(7, 120);
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), ELS.HEADERS.SETTINGS.length).setWrap(true);
}

function Setup_applyPrintSettingsValidation_(sheet) {
  sheet.getRange(2, 2).setDataValidation(Setup_listValidation_(Setup_choiceLabels_(ELS.PRINT_TARGET_CHOICES)));
  sheet.getRange(3, 2).setDataValidation(Setup_listValidation_(Setup_choiceLabels_(ELS.ENVELOPE_SIZE_CHOICES)));
  sheet.getRange(4, 2).insertCheckboxes();
}

function Setup_choiceLabels_(choices) {
  var labels = [];
  for (var i = 0; i < choices.length; i += 1) labels.push(choices[i][0]);
  return labels;
}

function Setup_listValidation_(choices) {
  return SpreadsheetApp.newDataValidation()
    .requireValueInList(choices, true)
    .setAllowInvalid(false)
    .build();
}

function Setup_initializeSender(ss) {
  var sheet = Setup_getOrCreateInputSheet_(ss, ELS.SHEETS.SENDER, ELS.LEGACY_SHEET_NAMES.SENDER);
  var senderSamples = Setup_senderSampleRows_();
  if (sheet.getLastRow() <= 1) {
    SheetRepository_clearAndWrite(sheet, ELS.HEADERS.SENDER, senderSamples);
  } else {
    SheetRepository_rewriteWithHeaders(sheet, ELS.HEADERS.SENDER, Setup_senderAliases_());
    Setup_appendMissingSampleRows_(sheet, ELS.HEADERS.SENDER, senderSamples, ['氏名', '備考']);
  }

  var orgSheet = Setup_getOrCreateInputSheet_(ss, ELS.SHEETS.SENDER_ORG, ELS.LEGACY_SHEET_NAMES.SENDER_ORG);
  var orgSenderSamples = Setup_senderOrgSampleRows_();
  if (orgSheet.getLastRow() <= 1) {
    SheetRepository_clearAndWrite(orgSheet, ELS.HEADERS.SENDER_ORG, orgSenderSamples);
  } else {
    SheetRepository_rewriteWithHeaders(orgSheet, ELS.HEADERS.SENDER_ORG, Setup_senderOrgAliases_());
    Setup_appendMissingSampleRows_(orgSheet, ELS.HEADERS.SENDER_ORG, orgSenderSamples, ['法人名・団体名', '担当者名', 'メモ']);
  }
}

function Setup_initializeRecipients(ss) {
  var personal = Setup_getOrCreateInputSheet_(ss, ELS.SHEETS.PERSONAL, ELS.LEGACY_SHEET_NAMES.PERSONAL);
  var personalSamples = Setup_personalSampleRows_();
  if (personal.getLastRow() <= 1) {
    SheetRepository_clearAndWrite(personal, ELS.HEADERS.PERSONAL, personalSamples);
  } else {
    SheetRepository_rewriteWithHeaders(personal, ELS.HEADERS.PERSONAL, Setup_recipientAliases_());
    Setup_appendMissingSampleRows_(personal, ELS.HEADERS.PERSONAL, personalSamples, ['氏名', 'メモ']);
  }

  var org = Setup_getOrCreateInputSheet_(ss, ELS.SHEETS.ORG, ELS.LEGACY_SHEET_NAMES.ORG);
  var orgSamples = Setup_orgSampleRows_();
  if (org.getLastRow() <= 1) {
    SheetRepository_clearAndWrite(org, ELS.HEADERS.ORG, orgSamples);
  } else {
    SheetRepository_rewriteWithHeaders(org, ELS.HEADERS.ORG, Setup_orgAliases_());
    Setup_appendMissingSampleRows_(org, ELS.HEADERS.ORG, orgSamples, ['法人名・団体名', '部署名', 'メモ']);
  }

  var orgPerson = Setup_getOrCreateInputSheet_(ss, ELS.SHEETS.ORG_PERSON, ELS.LEGACY_SHEET_NAMES.ORG_PERSON);
  var orgPersonSamples = Setup_orgPersonSampleRows_();
  if (orgPerson.getLastRow() <= 1) {
    SheetRepository_clearAndWrite(orgPerson, ELS.HEADERS.ORG_PERSON, orgPersonSamples);
  } else {
    SheetRepository_rewriteWithHeaders(orgPerson, ELS.HEADERS.ORG_PERSON, Setup_orgPersonAliases_());
    Setup_appendMissingSampleRows_(orgPerson, ELS.HEADERS.ORG_PERSON, orgPersonSamples, ['法人名・団体名', '担当者名', 'メモ']);
  }
}

function Setup_getOrCreateInputSheet_(ss, sheetName, legacyNames) {
  var sheet = ss.getSheetByName(sheetName);
  if (sheet) return sheet;
  var names = legacyNames || [];
  for (var i = 0; i < names.length; i += 1) {
    var legacy = ss.getSheetByName(names[i]);
    if (!legacy) continue;
    legacy.setName(sheetName);
    return legacy;
  }
  return SheetRepository_getOrCreateSheet(ss, sheetName);
}

function Setup_initializeLogs(ss) {
  var rows = Setup_collectLogRows_(ss);
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.LOG);
  SheetRepository_clearAndWrite(sheet, ELS.HEADERS.LOG, Setup_logRowsToValues_(rows));
  Setup_formatLogSheet_(sheet);
}

function Setup_collectLogRows_(ss) {
  var rows = [];
  var seen = {};
  Setup_addLogRows_(rows, seen, Setup_readLogRowsFromSheet_(ss.getSheetByName(ELS.SHEETS.LOG), ''));
  Setup_addLogRows_(rows, seen, Setup_readLogRowsFromSheet_(ss.getSheetByName('住所補完ログ'), '住所補完'));
  Setup_addLogRows_(rows, seen, Setup_readLogRowsFromSheet_(ss.getSheetByName('出力ジョブ'), '印刷ジョブ'));
  return rows;
}

function Setup_addLogRows_(rows, seen, additions) {
  for (var i = 0; i < additions.length; i += 1) {
    var key = Setup_logRowKey_(additions[i]);
    if (seen[key]) continue;
    seen[key] = true;
    rows.push(additions[i]);
  }
}

function Setup_readLogRowsFromSheet_(sheet, fallbackType) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  var sourceRows = SheetRepository_readObjects(sheet);
  var rows = [];
  for (var i = 0; i < sourceRows.length; i += 1) {
    var row = Setup_normalizeLogRow_(sourceRows[i], fallbackType);
    if (row) rows.push(row);
  }
  return rows;
}

function Setup_normalizeLogRow_(row, fallbackType) {
  var type = String(row['ログ種別'] || fallbackType || '').trim();
  if (!type) type = row['jobId'] ? '印刷ジョブ' : '住所補完';
  var normalized = { 'ログ種別': type };
  for (var i = 1; i < ELS.HEADERS.LOG.length; i += 1) {
    var header = ELS.HEADERS.LOG[i];
    if (SheetRepository_hasUsableValue_(row[header])) normalized[header] = row[header];
  }
  if (type === '印刷ジョブ' && !SheetRepository_hasUsableValue_(normalized['実行日時']) && SheetRepository_hasUsableValue_(row['作成日時'])) {
    normalized['実行日時'] = row['実行日時'];
  }
  return normalized;
}

function Setup_logRowKey_(row) {
  if (row['jobId']) return 'JOB:' + row['jobId'];
  var parts = ['ADDR', row['実行日時'], row['対象シート'], row['行番号'], row['郵便番号'], row['結果'], row['メッセージ']];
  return parts.join('\u0001');
}

function Setup_logRowsToValues_(rows) {
  var values = [];
  for (var r = 0; r < rows.length; r += 1) {
    var row = [];
    for (var c = 0; c < ELS.HEADERS.LOG.length; c += 1) {
      var header = ELS.HEADERS.LOG[c];
      row.push(SheetRepository_hasUsableValue_(rows[r][header]) ? rows[r][header] : '');
    }
    values.push(row);
  }
  return values;
}

function Setup_formatLogSheet_(sheet) {
  sheet.setColumnWidth(1, 110);
  sheet.setColumnWidth(2, 160);
  sheet.setColumnWidth(3, 180);
  sheet.setColumnWidth(4, 80);
  sheet.setColumnWidth(5, 100);
  sheet.setColumnWidth(6, 90);
  sheet.setColumnWidth(7, 80);
  sheet.setColumnWidth(8, 260);
  sheet.setColumnWidth(9, 160);
  sheet.setColumnWidth(10, 180);
  sheet.setColumnWidth(11, 120);
  sheet.setColumnWidth(12, 120);
  sheet.setColumnWidth(13, 150);
  sheet.setColumnWidth(14, 100);
  sheet.setColumnWidth(15, 260);
  sheet.setColumnWidth(16, 160);
  sheet.setColumnWidth(17, 260);
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), ELS.HEADERS.LOG.length).setWrap(true);
}

function Setup_initializeConstants(ss) {
  var sheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.CONSTANTS);
  SheetRepository_clearAndWrite(sheet, ELS.HEADERS.CONSTANTS, [
    ['version', ELS.VERSION, 'GAS project version'],
    ['createdBy', 'EnvelopeLabelSystem_setup', '初期化関数']
  ]);
  sheet.hideSheet();
}

function Setup_applyValidation(ss) {
  SheetRepository_applyCheckboxes(ss.getSheetByName(ELS.SHEETS.PERSONAL), '出力');
  SheetRepository_applyCheckboxes(ss.getSheetByName(ELS.SHEETS.ORG), '出力');
  SheetRepository_applyCheckboxes(ss.getSheetByName(ELS.SHEETS.ORG_PERSON), '出力');
  SheetRepository_applyCheckboxes(ss.getSheetByName(ELS.SHEETS.SENDER), '使用');
  SheetRepository_applyCheckboxes(ss.getSheetByName(ELS.SHEETS.SENDER_ORG), '使用');
}

function Setup_applyInputFormatting(ss) {
  Setup_applyTextFormats_(ss.getSheetByName(ELS.SHEETS.PERSONAL), [
    '郵便番号',
    '番地以降',
    '建物名・部屋番号'
  ]);
  Setup_applyTextFormats_(ss.getSheetByName(ELS.SHEETS.ORG), [
    '郵便番号',
    '番地以降',
    '建物名等'
  ]);
  Setup_applyTextFormats_(ss.getSheetByName(ELS.SHEETS.ORG_PERSON), [
    '郵便番号',
    '番地以降',
    '建物名等'
  ]);
  Setup_applyTextFormats_(ss.getSheetByName(ELS.SHEETS.SENDER), [
    '郵便番号',
    '番地以降',
    '建物名・部屋番号',
    '電話番号'
  ]);
  Setup_applyTextFormats_(ss.getSheetByName(ELS.SHEETS.SENDER_ORG), [
    '郵便番号',
    '番地以降',
    '建物名等'
  ]);
}

function Setup_applyTextFormats_(sheet, headerNames) {
  if (!sheet) return;
  for (var i = 0; i < headerNames.length; i += 1) {
    SheetRepository_applyTextFormat(sheet, headerNames[i]);
  }
}

function Setup_ensureInstallableTriggers(ss) {
  var handler = 'EnvelopeLabelSystem_onEdit';
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i += 1) {
    if (triggers[i].getHandlerFunction() === handler) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger(handler).forSpreadsheet(ss).onEdit().create();
}

function Setup_syncInputColumnWidths(ss) {
  var personal = ss.getSheetByName(ELS.SHEETS.PERSONAL);
  if (!personal) return;
  Setup_applyPersonalColumnWidths_(personal);
  Setup_copyInputColumnWidths_(personal, ss.getSheetByName(ELS.SHEETS.ORG));
  Setup_copyInputColumnWidths_(personal, ss.getSheetByName(ELS.SHEETS.ORG_PERSON));
  Setup_copyInputColumnWidths_(personal, ss.getSheetByName(ELS.SHEETS.SENDER));
  Setup_copyInputColumnWidths_(personal, ss.getSheetByName(ELS.SHEETS.SENDER_ORG));
}

function Setup_applyPersonalColumnWidths_(sheet) {
  if (!sheet) return;
  var map = SheetRepository_headerMap(sheet);
  var headers = Object.keys(ELS.PERSONAL_COLUMN_WIDTHS);
  for (var i = 0; i < headers.length; i += 1) {
    var header = headers[i];
    if (!map[header]) continue;
    sheet.setColumnWidth(map[header], ELS.PERSONAL_COLUMN_WIDTHS[header]);
  }
}

function Setup_copyInputColumnWidths_(sourceSheet, targetSheet) {
  if (!sourceSheet || !targetSheet) return;
  var sourceMap = SheetRepository_headerMap(sourceSheet);
  var lastCol = targetSheet.getLastColumn();
  if (lastCol < 1) return;
  var targetHeaders = targetSheet.getRange(1, 1, 1, lastCol).getValues()[0];
  for (var i = 0; i < targetHeaders.length; i += 1) {
    var targetHeader = String(targetHeaders[i] || '').trim();
    if (!targetHeader) continue;
    var sourceHeader = Setup_columnWidthSourceHeader_(targetHeader);
    var sourceCol = sourceMap[sourceHeader];
    if (!sourceCol) continue;
    targetSheet.setColumnWidth(i + 1, sourceSheet.getColumnWidth(sourceCol));
  }
}

function Setup_columnWidthSourceHeader_(header) {
  var aliases = {
    '使用': '出力',
    '法人名・団体名': '氏名',
    '部署名': '氏名',
    '役職名': '氏名',
    '担当者名': '氏名',
    '氏名・法人名': '氏名',
    '建物名等': '建物名・部屋番号',
    '電話番号': '郵便番号',
    '備考': 'メモ',
  };
  return aliases[header] || header;
}

function Setup_writeFolderSettings(folders) {
  Config_setSetting('rootFolderId', folders.root.getId());
  Config_setSetting('outputRootFolderId', folders.output.getId());
}

function Setup_removeEmptyDefaultSheets(ss) {
  var defaultNames = ['シート1', 'Sheet1'];
  for (var i = 0; i < defaultNames.length; i += 1) {
    var sheet = ss.getSheetByName(defaultNames[i]);
    if (!sheet) continue;
    if (ss.getSheets().length <= 1) continue;
    if (!Setup_isSheetEmpty_(sheet)) continue;
    ss.deleteSheet(sheet);
  }
}

function Setup_removeObsoleteSheets(ss) {
  var names = [
    '入力コード種別',
    '印刷設定',
    'テンプレート設定',
    'ラベル配置設定',
    '住所補完ログ',
    '出力ジョブ',
    '差出人設定',
    '差出人法人',
    '個人_様',
    '法人_御中',
    '法人_様',
    'A4_表面_作業用',
    'A4_裏面_作業用',
    'A4_表裏セット_作業用'
  ];
  for (var i = 0; i < names.length; i += 1) {
    var sheet = ss.getSheetByName(names[i]);
    if (sheet && ss.getSheets().length > 1) ss.deleteSheet(sheet);
  }
}

function Setup_applySheetOrder(ss) {
  for (var i = 0; i < ELS.SHEET_ORDER.length; i += 1) {
    var sheet = ss.getSheetByName(ELS.SHEET_ORDER[i]);
    if (!sheet) continue;
    sheet.showSheet();
    ss.setActiveSheet(sheet);
    ss.moveActiveSheet(i + 1);
  }
  Setup_hideSheetIfPresent_(ss, ELS.SHEETS.README);
  Setup_hideSheetIfPresent_(ss, ELS.SHEETS.CONSTANTS);
  var first = ss.getSheetByName(ELS.SHEETS.PRINT_SETTINGS);
  if (first) ss.setActiveSheet(first);
}

function Setup_hideSheetIfPresent_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet || ss.getSheets().length <= 1) return;
  sheet.hideSheet();
}

function Setup_recipientAliases_() {
  return {
    '郵便番号': function (row) { return Setup_postalCodeFromRow_(row); },
    'メモ': function (row) { return Setup_cleanDeprecatedApiNote_(row['メモ']); }
  };
}

function Setup_orgAliases_() {
  return {
    '郵便番号': function (row) { return Setup_postalCodeFromRow_(row); },
    'メモ': function (row) { return Setup_cleanDeprecatedApiNote_(row['メモ']); }
  };
}

function Setup_orgPersonAliases_() {
  return {
    '郵便番号': function (row) { return Setup_postalCodeFromRow_(row); },
    '担当者名': ['担当者名', '氏名'],
    'メモ': function (row) { return Setup_cleanDeprecatedApiNote_(row['メモ']); }
  };
}

function Setup_senderAliases_() {
  return {
    '氏名': ['氏名', '氏名・法人名'],
    '郵便番号': function (row) { return Setup_postalCodeFromRow_(row); },
    '建物名・部屋番号': ['建物名・部屋番号', '建物名等'],
    '備考': function (row) { return Setup_cleanDeprecatedApiNote_(row['備考']); }
  };
}

function Setup_senderOrgAliases_() {
  return {
    '法人名・団体名': ['法人名・団体名', '氏名・法人名'],
    '担当者名': ['担当者名', '氏名'],
    '郵便番号': function (row) { return Setup_postalCodeFromRow_(row); },
    'ステータス': ['ステータス'],
    'メモ': function (row) { return Setup_cleanDeprecatedApiNote_(row['メモ'] || row['備考']); }
  };
}

function Setup_senderSampleRows_() {
  return [
    [true, '架空 差出', '1000004', '東京都', '千代田区', '大手町', '1-2-3', 'サンプルハイツ', '', '通常例（建物名あり）'],
    [false, 'テスト 短名', '1500002', '東京都', '渋谷区', '渋谷', '2-21-1', '', '', '短い例（建物名なし）'],
    [false, 'テスト 長名', '5300001', '大阪府', '大阪市北区', '梅田', '3-1-1', 'グランフロント大阪タワーA 3501', '', '長い例（住所・建物名あり）'],
    [false, 'テスト 番地', '0600001', '北海道', '札幌市中央区', '北一条西', '2', '', '', '短い例（番地のみ・建物名なし）']
  ];
}

function Setup_senderOrgSampleRows_() {
  return [
    [false, '株式会社架空サンプル', '営業部', '部長', '架空 担当', '1000004', '東京都', '千代田区', '大手町', '1-1-1', 'サンプルビル', 'OK', '通常例（法人担当者差出人）'],
    [false, '合同会社架空ミドリ', '管理部', '', 'デモ 担当', '4600008', '愛知県', '名古屋市中区', '栄', '3-5-1', '', 'OK', '役職なし・建物名なし'],
    [false, '株式会社架空サンプルホールディングス国際営業企画ソリューション本部', '第一営業企画ソリューション統括部法人第一課', '上席執行役員営業企画本部長', '長文 担当', '5300001', '大阪府', '大阪市北区', '梅田', '3-1-1', 'グランフロント大阪タワーA 3501', 'OK', '長い例（法人名・部署名・役職名あり）'],
    [false, '有限会社架空アオイ', '', '代表取締役', '役職 担当', '8100001', '福岡県', '福岡市中央区', '天神', '1-1-1', '', 'OK', '部署なし・建物名なし'],
    [false, '株式会社ナシ担当サンプル', '総務部', '', '', '1000004', '東京都', '千代田区', '大手町', '1-1-1', '', 'OK', '担当者名なし（法人名・部署名を差出人名に使用）']
  ];
}

function Setup_personalSampleRows_() {
  return [
    [false, '架空 名前', '1000004', '東京都', '千代田区', '大手町', '1-1-1', '', 'OK', '短い例（建物名なし）'],
    [false, 'テスト 長名', '5300001', '大阪府', '大阪市北区', '梅田', '3-1-1', 'グランフロント大阪タワーA 3501', 'OK', '長い例（建物名あり）'],
    [false, '架空 担当', '0600001', '北海道', '札幌市中央区', '北一条西', '2', '', 'OK', '短い例（番地のみ）'],
    [false, 'テスト 数字', '2200012', '神奈川県', '横浜市西区', 'みなとみらい', '2-3-5', 'サンプルタワー', 'OK', '長い例（数字変換確認）']
  ];
}

function Setup_orgSampleRows_() {
  return [
    [false, '株式会社架空サンプル', '総務部', '1000004', '東京都', '千代田区', '大手町', '1-1-1', '', 'OK', '短い例（建物名なし）'],
    [false, '合同会社架空ミドリ', '', '4600008', '愛知県', '名古屋市中区', '栄', '3-5-1', '', 'OK', '部署名なし・建物名なし'],
    [false, '株式会社架空サンプルホールディングス国際営業企画ソリューション本部', '第一営業企画ソリューション統括部法人第一課', '5300001', '大阪府', '大阪市北区', '梅田', '3-1-1', 'グランフロント大阪タワーA 3501', 'OK', '長い例（法人名・部署名・建物名あり）'],
    [false, '一般社団法人架空アオイ地域文化研究センター', '事務局', '8100001', '福岡県', '福岡市中央区', '天神', '1-1-1', '', 'OK', '長い例（建物名なし）']
  ];
}

function Setup_orgPersonSampleRows_() {
  return [
    [false, '株式会社架空サンプル', '営業部', '部長', '架空 担当', '1000004', '東京都', '千代田区', '大手町', '1-1-1', '', 'OK', '通常例（建物名なし）'],
    [false, '合同会社架空ミドリ', '管理部', '', 'デモ 担当', '4600008', '愛知県', '名古屋市中区', '栄', '3-5-1', '', 'OK', '役職なし・建物名なし'],
    [false, '株式会社架空サンプルホールディングス国際営業企画ソリューション本部', '第一営業企画ソリューション統括部法人第一課', '上席執行役員営業企画本部長', '長文 担当', '5300001', '大阪府', '大阪市北区', '梅田', '3-1-1', 'グランフロント大阪タワーA 3501', 'OK', '長い例（全項目あり）'],
    [false, '有限会社架空アオイ', '', '代表取締役', '役職 担当', '8100001', '福岡県', '福岡市中央区', '天神', '1-1-1', '', 'OK', '部署なし・建物名なし']
  ];
}

function Setup_appendMissingSampleRows_(sheet, headers, sampleRows, uniqueHeaders) {
  if (!sheet || !sampleRows || !sampleRows.length) return;
  var existing = SheetRepository_readObjects(sheet);
  var keys = {};
  for (var i = 0; i < existing.length; i += 1) {
    keys[Setup_sampleRowKey_(existing[i], uniqueHeaders)] = true;
  }
  var rowsToAppend = [];
  for (var r = 0; r < sampleRows.length; r += 1) {
    var sampleObject = Setup_objectFromRow_(headers, sampleRows[r]);
    var key = Setup_sampleRowKey_(sampleObject, uniqueHeaders);
    if (keys[key]) continue;
    keys[key] = true;
    rowsToAppend.push(sampleRows[r]);
  }
  if (rowsToAppend.length) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, headers.length).setValues(rowsToAppend);
  }
}

function Setup_objectFromRow_(headers, row) {
  var obj = {};
  for (var i = 0; i < headers.length; i += 1) obj[headers[i]] = row[i];
  return obj;
}

function Setup_sampleRowKey_(row, uniqueHeaders) {
  var parts = [];
  for (var i = 0; i < uniqueHeaders.length; i += 1) {
    parts.push(String(row[uniqueHeaders[i]] || '').trim());
  }
  return parts.join('\u0001');
}

function Setup_postalCodeFromRow_(row) {
  var headers = ['郵便番号', '住所コード', '入力コード'];
  for (var i = 0; i < headers.length; i += 1) {
    var value = row[headers[i]];
    if (!SheetRepository_hasUsableValue_(value)) continue;
    var normalized = AddressNormalizer_normalizePostalCodeSearch(value);
    if (/^\d{7}$/.test(normalized)) return normalized;
  }
  return '';
}

function Setup_cleanDeprecatedApiNote_(value) {
  var text = String(value || '').trim();
  if (!text) return '';
  if (/日本郵便|JAPAN_POST|デジタルアドレス|Cloud Run|固定IP/.test(text)) return '';
  return value;
}

function Setup_isSheetEmpty_(sheet) {
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) return true;
  var values = sheet.getRange(1, 1, lastRow, lastCol).getDisplayValues();
  for (var r = 0; r < values.length; r += 1) {
    for (var c = 0; c < values[r].length; c += 1) {
      if (String(values[r][c] || '').trim()) return false;
    }
  }
  return true;
}

// ===== AddressNormalizer.gs =====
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

// ===== PostalCodeClient.gs =====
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

// ===== AddressApiClient.gs =====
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

// ===== RecipientRepository.gs =====
function RecipientRepository_getOutputRecipients(sheetName) {
  return RecipientRepository_getRecipients(sheetName);
}

function RecipientRepository_getRecipients(sheetName) {
  var ss = Config_getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error('シートが見つかりません: ' + sheetName);
  if (sheetName === ELS.SHEETS.PERSONAL) return RecipientRepository_personalRows_(sheet);
  if (sheetName === ELS.SHEETS.ORG) return RecipientRepository_orgRows_(sheet);
  if (sheetName === ELS.SHEETS.ORG_PERSON) return RecipientRepository_orgPersonRows_(sheet);
  if (RecipientRepository_isSenderSheet_(sheetName)) return RecipientRepository_senderRows_(sheet, sheetName);
  throw new Error('宛先シートではありません: ' + sheetName);
}

function RecipientRepository_personalRows_(sheet) {
  var rows = SheetRepository_readObjects(sheet);
  var recipients = [];
  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    if (!RecipientRepository_shouldIncludeRow_(row)) continue;
    var print = AddressNormalizer_buildPersonalPrintFields(row);
    recipients.push({
      recipientType: 'PERSONAL',
      displayName: print.displayName,
      zip: print.zip,
      addressLine1: print.addressLine1,
      addressLine2: print.addressLine2,
      addressLine3: print.addressLine3,
      addressLine4: print.addressLine4,
      sourceSheetName: sheet.getName(),
      sourceRow: row._row
    });
  }
  return recipients;
}

function RecipientRepository_orgRows_(sheet) {
  var rows = SheetRepository_readObjects(sheet);
  var recipients = [];
  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    if (!RecipientRepository_shouldIncludeRow_(row)) continue;
    var print = AddressNormalizer_buildOrgPrintFields(row);
    recipients.push({
      recipientType: 'ORG',
      displayName: print.displayName,
      zip: print.zip,
      addressLine1: print.addressLine1,
      addressLine2: print.addressLine2,
      addressLine3: print.addressLine3,
      addressLine4: print.addressLine4,
      sourceSheetName: sheet.getName(),
      sourceRow: row._row
    });
  }
  return recipients;
}

function RecipientRepository_orgPersonRows_(sheet) {
  var rows = SheetRepository_readObjects(sheet);
  var recipients = [];
  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    if (!RecipientRepository_shouldIncludeRow_(row)) continue;
    var print = AddressNormalizer_buildOrgPersonPrintFields(row);
    recipients.push({
      recipientType: 'ORG_PERSON',
      displayName: print.displayName,
      recipientTitle: print.recipientTitle,
      zip: print.zip,
      addressLine1: print.addressLine1,
      addressLine2: print.addressLine2,
      addressLine3: print.addressLine3,
      addressLine4: print.addressLine4,
      sourceSheetName: sheet.getName(),
      sourceRow: row._row
    });
  }
  return recipients;
}

function RecipientRepository_shouldIncludeRow_(row) {
  return SheetRepository_truthy(row['出力']);
}

function RecipientRepository_senderRows_(sheet, sheetName) {
  var rows = SheetRepository_readObjects(sheet);
  var recipients = [];
  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    if (!SheetRepository_truthy(row['使用'])) continue;
    var print = sheetName === ELS.SHEETS.SENDER_ORG
      ? AddressNormalizer_buildSenderOrgPrintFields(row)
      : AddressNormalizer_buildSenderPersonalPrintFields(row);
    recipients.push({
      recipientType: 'SENDER',
      displayName: print.displayName,
      recipientTitle: print.recipientTitle || '',
      zip: print.zip,
      addressLine1: print.addressLine1,
      addressLine2: print.addressLine2,
      addressLine3: print.addressLine3,
      addressLine4: print.addressLine4,
      sourceSheetName: sheet.getName(),
      sourceRow: row._row
    });
  }
  return recipients;
}

function RecipientRepository_isSenderSheet_(sheetName) {
  return sheetName === ELS.SHEETS.SENDER || sheetName === ELS.SHEETS.SENDER_ORG;
}

// ===== LabelTemplateRepository.gs =====
function LabelTemplateRepository_getTemplate(templateId) {
  var ss = Config_getSpreadsheet();
  var template = LabelTemplateRepository_findInSettings_(ss, templateId)
    || LabelTemplateRepository_findInLegacySheet_(ss, templateId)
    || LabelTemplateRepository_defaultTemplate_(templateId);
  if (!template) throw new Error('templateId が見つかりません: ' + templateId);

  return {
    templateId: String(template.templateId),
    envelopeName: String(template.envelopeName || ''),
    side: String(template.side || ''),
    envelopeSize: String(template.envelopeSize || ''),
    description: String(template.description || '')
  };
}

function LabelTemplateRepository_findInSettings_(ss, templateId) {
  var sheet = ss.getSheetByName(ELS.SHEETS.SETTINGS);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = SheetRepository_readObjects(sheet);
  for (var i = 0; i < rows.length; i += 1) {
    if (String(rows[i]['区分'] || '').trim() !== 'テンプレート設定') continue;
    if (String(rows[i]['key'] || '').trim() !== String(templateId)) continue;
    return LabelTemplateRepository_templateFromSettingsRow_(rows[i]);
  }
  return null;
}

function LabelTemplateRepository_templateFromSettingsRow_(row) {
  return {
    templateId: String(row['key'] || ''),
    envelopeName: row['封筒'],
    side: row['用途'],
    envelopeSize: row['封筒サイズ'],
    description: row['説明']
  };
}

function LabelTemplateRepository_findInLegacySheet_(ss, templateId) {
  var sheet = ss.getSheetByName('テンプレート設定');
  if (!sheet || sheet.getLastRow() < 2) return null;
  var rows = SheetRepository_readObjects(sheet);
  for (var i = 0; i < rows.length; i += 1) {
    if (String(rows[i]['templateId']) !== String(templateId)) continue;
    return {
      templateId: rows[i]['templateId'],
      envelopeName: rows[i]['封筒'],
      side: rows[i]['用途'],
      envelopeSize: rows[i]['封筒サイズ'],
      description: rows[i]['説明']
    };
  }
  return null;
}

function LabelTemplateRepository_defaultTemplate_(templateId) {
  for (var i = 0; i < ELS.DEFAULT_TEMPLATES.length; i += 1) {
    if (String(ELS.DEFAULT_TEMPLATES[i][0]) !== String(templateId)) continue;
    return {
      templateId: ELS.DEFAULT_TEMPLATES[i][0],
      envelopeName: ELS.DEFAULT_TEMPLATES[i][1],
      side: ELS.DEFAULT_TEMPLATES[i][2],
      envelopeSize: ELS.DEFAULT_TEMPLATES[i][3],
      description: ELS.DEFAULT_TEMPLATES[i][4]
    };
  }
  return null;
}

function LabelTemplateRepository_listTemplateIds() {
  var ss = Config_getSpreadsheet();
  var rows = LabelTemplateRepository_templateRowsFromSettings_(ss);
  if (!rows.length) rows = LabelTemplateRepository_templateRowsFromLegacySheet_(ss);
  if (!rows.length) rows = LabelTemplateRepository_defaultTemplateRows_();
  var ids = [];
  for (var i = 0; i < rows.length; i += 1) ids.push(String(rows[i].templateId));
  return ids;
}

function LabelTemplateRepository_templateRowsFromSettings_(ss) {
  var sheet = ss.getSheetByName(ELS.SHEETS.SETTINGS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var objects = SheetRepository_readObjects(sheet);
  var rows = [];
  for (var i = 0; i < objects.length; i += 1) {
    if (String(objects[i]['区分'] || '').trim() !== 'テンプレート設定') continue;
    if (!String(objects[i]['key'] || '').trim()) continue;
    rows.push(LabelTemplateRepository_templateFromSettingsRow_(objects[i]));
  }
  return rows;
}

function LabelTemplateRepository_templateRowsFromLegacySheet_(ss) {
  var sheet = ss.getSheetByName('テンプレート設定');
  if (!sheet || sheet.getLastRow() < 2) return [];
  var objects = SheetRepository_readObjects(sheet);
  var rows = [];
  for (var i = 0; i < objects.length; i += 1) {
    if (!String(objects[i]['templateId'] || '').trim()) continue;
    rows.push({
      templateId: objects[i]['templateId'],
      envelopeName: objects[i]['封筒'],
      side: objects[i]['用途'],
      envelopeSize: objects[i]['封筒サイズ'],
      description: objects[i]['説明']
    });
  }
  return rows;
}

function LabelTemplateRepository_defaultTemplateRows_() {
  var rows = [];
  for (var i = 0; i < ELS.DEFAULT_TEMPLATES.length; i += 1) {
    rows.push(LabelTemplateRepository_defaultTemplate_(ELS.DEFAULT_TEMPLATES[i][0]));
  }
  return rows;
}

// ===== HtmlPdfExportService.gs =====
function HtmlPdfExportService_exportLabelsToPdf(template, recipients, fileName) {
  var html = HtmlPdfExportService_buildHtml_(template, recipients);
  return Utilities
    .newBlob(html, 'text/html', fileName.replace(/\.pdf$/i, '.html'))
    .getAs(MimeType.PDF)
    .setName(fileName);
}

function HtmlPdfExportService_buildHtml_(template, recipients) {
  var metrics = HtmlPdfExportService_envelopeMetrics_(template);
  var fontFamily = HtmlPdfExportService_escapeCss_(HtmlPdfExportService_defaultFont_());
  var pages = [];
  var rows = recipients && recipients.length ? recipients : [{}];

  for (var i = 0; i < rows.length; i += 1) {
    pages.push(HtmlPdfExportService_renderEnvelopePage_(template, metrics, rows[i]));
  }

  return [
    '<!DOCTYPE html>',
    '<html>',
    '<head>',
    '<meta charset="UTF-8">',
    '<style>',
    '@page { size: ' + metrics.pageWidthMm + 'mm ' + metrics.pageHeightMm + 'mm; margin: 0; }',
    'html, body { margin: 0; padding: 0; }',
    'body { font-family: "' + fontFamily + '", "Yu Mincho", "Yu Gothic", serif; color: #111; }',
    '.sheet-page { width: ' + metrics.pageWidthMm + 'mm; height: ' + metrics.pageHeightMm + 'mm; position: relative; overflow: hidden; box-sizing: border-box; page-break-after: always; background: #fff; }',
    '.sheet-page:last-child { page-break-after: auto; }',
    '.envelope { width: ' + metrics.widthMm + 'mm; height: ' + metrics.heightMm + 'mm; position: absolute; left: ' + metrics.envelopeLeftMm + 'mm; top: ' + metrics.envelopeTopMm + 'mm; overflow: hidden; box-sizing: border-box; background: #fff; transform: scale(' + metrics.envelopeScale + '); transform-origin: top left; z-index: 10; }',
    '.envelope-guide { outline: none; }',
    '.guide-cut-line { position: absolute; box-sizing: border-box; z-index: 35; background: #111; border: 0.2mm solid #111; }',
    '.guide-cut-horizontal { height: ' + metrics.guideLineThicknessMm + 'mm; }',
    '.guide-cut-vertical { width: ' + metrics.guideLineThicknessMm + 'mm; }',
    '.zip-frame { position: absolute; display: flex; align-items: center; gap: ' + HtmlPdfExportService_zipGapMm_(template) + 'mm; color: #111; font-family: "Arial", sans-serif; font-weight: 500; }',
    '.zip-frame-vertical { flex-direction: column; align-items: center; gap: 0; }',
    '.zip-cell { width: ' + HtmlPdfExportService_zipCellWidthMm_(template) + 'mm; height: ' + HtmlPdfExportService_zipCellHeightMm_(template) + 'mm; box-sizing: border-box; border: ' + HtmlPdfExportService_zipTailBorderWidthMm_(template) + 'mm solid #d6422d; text-align: center; line-height: ' + HtmlPdfExportService_zipCellLineHeightMm_(template) + 'mm; font-size: ' + HtmlPdfExportService_zipFontSize_(template) + 'pt; }',
    '.zip-cell-head { border-width: ' + HtmlPdfExportService_zipHeadBorderWidthMm_(template) + 'mm; }',
    '.zip-frame-vertical .zip-cell { width: 6.4mm; height: 6.8mm; border-width: 0.3mm; line-height: 6.6mm; font-size: ' + HtmlPdfExportService_verticalZipFontSize_(template) + 'pt; }',
    '.zip-hyphen { width: ' + HtmlPdfExportService_zipHyphenWidthMm_(template) + 'mm; text-align: center; color: #d6422d; font-size: ' + HtmlPdfExportService_zipFontSize_(template) + 'pt; line-height: ' + HtmlPdfExportService_zipCellLineHeightMm_(template) + 'mm; }',
    '.vline { position: absolute; width: 6mm; text-align: center; line-height: 1.06; white-space: normal; }',
    '.front-address { font-size: ' + HtmlPdfExportService_addressFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_frontAddressLineHeight_() + '; }',
    '.front-recipient { position: absolute; text-align: center; line-height: ' + HtmlPdfExportService_frontNameLineHeight_() + '; }',
    '.front-recipient-title { display: block; font-size: ' + HtmlPdfExportService_titleFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_frontNameLineHeight_() + '; font-weight: 400; white-space: pre; }',
    '.front-recipient-name { display: block; font-size: ' + HtmlPdfExportService_nameFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_frontNameLineHeight_() + '; font-weight: 700; white-space: pre; }',
    '.front-name { position: absolute; width: 12mm; text-align: center; font-size: ' + HtmlPdfExportService_nameFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_frontNameLineHeight_() + '; font-weight: 700; }',
    '.h-address { position: absolute; font-size: ' + HtmlPdfExportService_horizontalAddressFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_horizontalAddressLineHeight_() + '; }',
    '.h-address-line { white-space: nowrap; }',
    '.h-title { position: absolute; font-size: ' + HtmlPdfExportService_horizontalTitleFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_horizontalNameLineHeight_() + '; text-align: center; white-space: nowrap; }',
    '.h-name { position: absolute; font-size: ' + HtmlPdfExportService_horizontalNameFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_horizontalNameLineHeight_() + '; font-weight: 700; letter-spacing: 0; }',
    '.h-back-sender { position: absolute; font-size: ' + HtmlPdfExportService_horizontalSenderAddressFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_horizontalSenderAddressLineHeight_() + '; text-align: right; white-space: nowrap; }',
    '.h-back-sender-name { position: absolute; font-size: ' + HtmlPdfExportService_horizontalSenderNameFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_horizontalSenderNameLineHeight_() + '; font-weight: 600; text-align: right; white-space: nowrap; }',
    '.back-address { position: absolute; text-align: center; font-size: ' + HtmlPdfExportService_senderAddressFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_senderAddressLineHeight_() + '; }',
    '.back-name { position: absolute; text-align: center; font-size: ' + HtmlPdfExportService_senderNameFontSize_(template, metrics) + 'pt; line-height: ' + HtmlPdfExportService_senderNameLineHeight_() + '; font-weight: 600; }',
    '.vjustify { display: flex; flex-direction: column; align-items: center; justify-content: space-between; }',
    '.vjustify span { display: block; line-height: 1; white-space: pre; }',
    '.hjustify { display: flex; align-items: center; justify-content: space-between; white-space: nowrap; }',
    '.hjustify span { display: block; line-height: 1; white-space: pre; }',
    '</style>',
    '</head>',
    '<body>',
    pages.join('\n'),
    '</body>',
    '</html>'
  ].join('\n');
}

function HtmlPdfExportService_chunkRecipients_(recipients) {
  var rows = recipients || [];
  var chunkSize = 20;
  var chunks = [];
  for (var i = 0; i < rows.length; i += chunkSize) {
    chunks.push(rows.slice(i, i + chunkSize));
  }
  if (!chunks.length) chunks.push([]);
  return chunks;
}

function HtmlPdfExportService_renderEnvelopePage_(template, metrics, recipient) {
  if (String(template.side || '') === '裏面') {
    if (metrics.horizontal) {
      return HtmlPdfExportService_renderHorizontalBackPage_(template, metrics, recipient || {});
    }
    return HtmlPdfExportService_renderBackPage_(template, metrics, recipient || {});
  }
  if (metrics.horizontal) {
    return HtmlPdfExportService_renderHorizontalFrontPage_(template, metrics, recipient || {});
  }
  return HtmlPdfExportService_renderVerticalFrontPage_(template, metrics, recipient || {});
}

function HtmlPdfExportService_renderVerticalFrontPage_(template, metrics, recipient) {
  var addressLines = HtmlPdfExportService_recipientAddressLines_(recipient);
  var layout = HtmlPdfExportService_verticalFrontLayout_(template, metrics, addressLines.length);
  var addressBottomMm = metrics.widthMm >= 200 ? 22 : 18;
  var nameBottomMm = addressBottomMm;
  var recipientTitle = String(recipient.recipientTitle || '').trim();
  var addressFit = HtmlPdfExportService_verticalFrontAddressFit_(addressLines, template, metrics, layout, addressBottomMm);
  var parts = [
    HtmlPdfExportService_openPage_(metrics),
    HtmlPdfExportService_renderZipFrame_(recipient.zip, metrics.zipTopMm, metrics.zipRightMm)
  ];

  for (var i = 0; i < addressLines.length; i += 1) {
    parts.push(
      '<div class="vline front-address" style="width: ' + layout.addressColumnWidthMm + 'mm; top: ' + layout.addressTopMm + 'mm; bottom: ' + addressBottomMm + 'mm; right: ' + HtmlPdfExportService_roundMm_(layout.addressRightMm + layout.addressLineGapMm * i) + 'mm; padding-top: ' + (i + 1) + 'em; font-size: ' + addressFit.fontSizePt + 'pt; line-height: ' + addressFit.lineHeight + '; box-sizing: border-box;">' +
      HtmlPdfExportService_verticalText_(addressLines[i]) +
      '</div>'
    );
  }

  var recipientFit = HtmlPdfExportService_verticalRecipientFit_(template, metrics, layout, nameBottomMm, recipientTitle, recipient.displayName || '');
  if (recipientTitle) {
    parts.push(
      '<div class="front-recipient vjustify" style="width: ' + layout.nameWidthMm + 'mm; top: ' + recipientFit.topMm + 'mm; bottom: ' + nameBottomMm + 'mm; left: ' + layout.nameLeftMm + 'mm; padding-top: ' + recipientFit.indentMm + 'mm; line-height: ' + recipientFit.lineHeight + '; box-sizing: border-box;">' +
      HtmlPdfExportService_verticalRecipientText_(recipientTitle, recipient.displayName || '', recipientFit) +
      '</div>'
    );
  } else {
    parts.push(
      '<div class="front-name vjustify" style="width: ' + layout.nameWidthMm + 'mm; top: ' + recipientFit.topMm + 'mm; bottom: ' + nameBottomMm + 'mm; left: ' + layout.nameLeftMm + 'mm; padding-top: ' + recipientFit.indentMm + 'mm; font-size: ' + recipientFit.nameFontSizePt + 'pt; line-height: ' + recipientFit.lineHeight + '; box-sizing: border-box;">' +
      HtmlPdfExportService_verticalJustifiedText_(recipient.displayName || '', '', 'line-height: ' + recipientFit.lineHeight + ';') +
      '</div>'
    );
  }
  parts.push(HtmlPdfExportService_closePage_(metrics));
  return parts.join('');
}

function HtmlPdfExportService_renderHorizontalFrontPage_(template, metrics, recipient) {
  var zipLayout = HtmlPdfExportService_horizontalFrontZipLayout_(metrics);
  var addressLines = HtmlPdfExportService_recipientAddressLines_(recipient);
  var textLayout = HtmlPdfExportService_horizontalFrontTextLayout_(template, metrics);
  var recipientTitle = String(recipient.recipientTitle || '').trim();
  var recipientFit = HtmlPdfExportService_horizontalRecipientFit_(template, metrics, textLayout, recipientTitle, recipient.displayName || '');
  var addressBottomMm = HtmlPdfExportService_roundMm_(textLayout.nameTopMm - 6);
  var addressFit = HtmlPdfExportService_horizontalFrontAddressFit_(addressLines, template, metrics, textLayout, addressBottomMm);
  var parts = [
    HtmlPdfExportService_openPage_(metrics),
    HtmlPdfExportService_renderVerticalZipFrame_(recipient.zip, zipLayout.zipTopMm, zipLayout.zipRightMm),
    '<div class="h-address" style="top: ' + textLayout.addressTopMm + 'mm; left: ' + textLayout.addressLeftMm + 'mm; right: ' + textLayout.addressRightMm + 'mm; font-size: ' + addressFit.fontSizePt + 'pt; line-height: ' + addressFit.lineHeight + ';">' +
      HtmlPdfExportService_horizontalAddressLines_(addressLines, addressFit) +
    '</div>',
    '<div class="h-name hjustify" style="top: ' + textLayout.nameTopMm + 'mm; left: ' + textLayout.nameLeftMm + 'mm; right: ' + textLayout.nameRightMm + 'mm; font-size: ' + recipientFit.nameFontSizePt + 'pt; line-height: ' + recipientFit.lineHeight + ';">' +
      HtmlPdfExportService_horizontalRecipientInlineText_(recipientTitle, recipient.displayName || '', recipientFit) +
    '</div>',
    HtmlPdfExportService_closePage_(metrics)
  ];
  return parts.join('');
}

function HtmlPdfExportService_renderHorizontalBackPage_(template, metrics, recipient) {
  var layout = HtmlPdfExportService_horizontalBackLayout_(metrics);
  var addressLines = HtmlPdfExportService_recipientAddressLines_(recipient);
  var fit = HtmlPdfExportService_horizontalBackFit_(template, metrics, layout, addressLines, recipient.recipientTitle || '', recipient.displayName || '');
  var parts = [
    HtmlPdfExportService_openPage_(metrics),
    HtmlPdfExportService_renderVerticalZipFrameAt_(recipient.zip, layout.zipTopMm, '', layout.zipLeftMm)
  ];
  for (var i = 0; i < addressLines.length; i += 1) {
    var lineStyle = [
      'top: ' + HtmlPdfExportService_roundMm_(layout.addressTopMm + fit.addressLineGapMm * i) + 'mm',
      'left: ' + layout.addressLeftMm + 'mm',
      'right: ' + layout.blockRightMm + 'mm'
    ];
    HtmlPdfExportService_appendFontStyleIfChanged_(
      lineStyle,
      fit.addressLineFontSizesPt[i],
      fit.defaultAddressFontSizePt,
      fit.addressLineHeight,
      fit.defaultAddressLineHeight
    );
    parts.push(
      '<div class="h-back-sender" style="' + lineStyle.join('; ') + ';">' +
      HtmlPdfExportService_escapeHtml_(addressLines[i]) +
      '</div>'
    );
  }
  var nameStyle = [
    'top: ' + fit.nameTopMm + 'mm',
    'left: ' + layout.addressLeftMm + 'mm',
    'right: ' + layout.blockRightMm + 'mm'
  ];
  HtmlPdfExportService_appendFontStyleIfChanged_(
    nameStyle,
    fit.nameFontSizePt,
    fit.defaultNameFontSizePt,
    fit.nameLineHeight,
    fit.defaultNameLineHeight
  );
  parts.push(
    '<div class="h-back-sender-name" style="' + nameStyle.join('; ') + ';">' +
    HtmlPdfExportService_horizontalSenderNameText_(recipient.recipientTitle || '', recipient.displayName || '', template, metrics, fit) +
    '</div>'
  );
  parts.push(HtmlPdfExportService_closePage_(metrics));
  return parts.join('');
}

function HtmlPdfExportService_renderBackPage_(template, metrics, recipient) {
  var addressLines = HtmlPdfExportService_recipientAddressLines_(recipient);
  var layout = HtmlPdfExportService_backLayout_(template, metrics, addressLines.length);
  var baseAddressFontPt = HtmlPdfExportService_senderAddressFontSize_(template, metrics);
  var maxAddressChars = HtmlPdfExportService_maxVerticalTextLength_(addressLines);
  var textBottomMm = HtmlPdfExportService_backTextBottomMm_(metrics, layout, maxAddressChars, baseAddressFontPt);
  var addressFit = HtmlPdfExportService_backAddressFit_(addressLines, template, metrics, layout, textBottomMm);
  textBottomMm = HtmlPdfExportService_backTextBottomMm_(metrics, layout, maxAddressChars, addressFit.fontSizePt, addressFit.lineHeight);
  addressFit = HtmlPdfExportService_backAddressFit_(addressLines, template, metrics, layout, textBottomMm);
  var senderFit = HtmlPdfExportService_verticalSenderFit_(template, metrics, layout, textBottomMm, recipient.recipientTitle || '', recipient.displayName || '');
  var parts = [
    HtmlPdfExportService_openPage_(metrics),
    HtmlPdfExportService_renderZipFrameAt_(recipient.zip, layout.zipTopMm, '', layout.zipLeftMm)
  ];

  for (var i = 0; i < addressLines.length; i += 1) {
    if (!addressLines[i]) continue;
    var lineStyle = [
      'width: ' + layout.addressColumnWidthMm + 'mm',
      'left: ' + HtmlPdfExportService_roundMm_(layout.addressLeftBaseMm - layout.addressLineGapMm * i) + 'mm'
    ];
    if (i === 0) {
      lineStyle.push('top: ' + layout.addressTopMm + 'mm');
    } else {
      lineStyle.push('bottom: ' + textBottomMm + 'mm');
    }
    HtmlPdfExportService_appendFontStyleIfChanged_(
      lineStyle,
      addressFit.fontSizePt,
      addressFit.defaultFontSizePt,
      addressFit.lineHeight,
      addressFit.defaultLineHeight
    );
    parts.push(
      '<div class="back-address" style="' + lineStyle.join('; ') + ';">' +
      HtmlPdfExportService_verticalText_(addressLines[i]) +
      '</div>'
    );
  }

  var nameStyle = [
    'width: ' + layout.nameColumnWidthMm + 'mm',
    'top: ' + layout.addressTopMm + 'mm',
    'bottom: ' + textBottomMm + 'mm',
    'left: ' + layout.nameLeftMm + 'mm',
    'padding-top: 2em',
    'box-sizing: border-box'
  ];
  HtmlPdfExportService_appendFontStyleIfChanged_(
    nameStyle,
    senderFit.nameFontSizePt,
    senderFit.defaultNameFontSizePt,
    senderFit.lineHeight,
    senderFit.defaultLineHeight
  );
  parts.push(
    '<div class="back-name vjustify" style="' + nameStyle.join('; ') + ';">' +
    HtmlPdfExportService_verticalSenderNameText_(recipient.recipientTitle || '', recipient.displayName || '', template, metrics, senderFit) +
    '</div>'
  );
  parts.push(HtmlPdfExportService_closePage_(metrics));
  return parts.join('');
}

function HtmlPdfExportService_openPage_(metrics) {
  return '<div class="sheet-page">' +
    '<div class="envelope ' + (metrics.guideOnA4 ? 'envelope-guide' : '') + '">';
}

function HtmlPdfExportService_closePage_(metrics) {
  return '</div>' + HtmlPdfExportService_renderA4Guide_(metrics) + '</div>';
}

function HtmlPdfExportService_renderA4Guide_(metrics) {
  if (!metrics.guideOnA4) return '';
  return HtmlPdfExportService_renderGuideCutLines_(metrics);
}

function HtmlPdfExportService_renderGuideCutLines_(metrics) {
  var left = metrics.envelopeLeftMm;
  var top = metrics.envelopeTopMm;
  var width = metrics.envelopeDisplayWidthMm;
  var height = metrics.envelopeDisplayHeightMm;
  var line = metrics.guideLineThicknessMm;
  if (metrics.guideAnchor === 'top-right') {
    return [
      HtmlPdfExportService_guideCutLine_(left, top, line, height, 'guide-cut-vertical'),
      HtmlPdfExportService_guideCutLine_(left, HtmlPdfExportService_roundMm_(top + height), width, line, 'guide-cut-horizontal')
    ].join('');
  }
  return [
    HtmlPdfExportService_guideCutLine_(left, top, width, line, 'guide-cut-horizontal'),
    HtmlPdfExportService_guideCutLine_(HtmlPdfExportService_roundMm_(left + width), top, line, height, 'guide-cut-vertical')
  ].join('');
}

function HtmlPdfExportService_guideCutLine_(leftMm, topMm, widthMm, heightMm, className) {
  return '<div class="guide-cut-line ' + className + '" style="left: ' + leftMm + 'mm; top: ' + topMm + 'mm; width: ' + widthMm + 'mm; height: ' + heightMm + 'mm;"></div>';
}

function HtmlPdfExportService_renderZipFrame_(zip, topMm, rightMm) {
  return HtmlPdfExportService_renderZipFrameAt_(zip, topMm, rightMm, '');
}

function HtmlPdfExportService_renderVerticalZipFrame_(zip, topMm, rightMm) {
  var digits = String(zip || '').replace(/\D/g, '').slice(0, 7);
  while (digits.length < 7) digits += ' ';
  return '<div class="zip-frame zip-frame-vertical" style="top: ' + topMm + 'mm; right: ' + rightMm + 'mm;">' +
    HtmlPdfExportService_zipVerticalCells_(digits) +
    '</div>';
}

function HtmlPdfExportService_renderVerticalZipFrameAt_(zip, topMm, rightMm, leftMm) {
  var horizontalPosition = rightMm !== '' && rightMm !== undefined && rightMm !== null
    ? 'right: ' + rightMm + 'mm;'
    : 'left: ' + leftMm + 'mm;';
  var digits = String(zip || '').replace(/\D/g, '').slice(0, 7);
  while (digits.length < 7) digits += ' ';
  return '<div class="zip-frame zip-frame-vertical" style="top: ' + topMm + 'mm; ' + horizontalPosition + '">' +
    HtmlPdfExportService_zipVerticalCells_(digits) +
    '</div>';
}

function HtmlPdfExportService_renderZipFrameAt_(zip, topMm, rightMm, leftMm) {
  var horizontalPosition = rightMm !== '' && rightMm !== undefined && rightMm !== null
    ? 'right: ' + rightMm + 'mm;'
    : 'left: ' + leftMm + 'mm;';
  var digits = String(zip || '').replace(/\D/g, '').slice(0, 7);
  while (digits.length < 7) digits += ' ';
  return '<div class="zip-frame" style="top: ' + topMm + 'mm; ' + horizontalPosition + '">' +
    HtmlPdfExportService_zipCells_(digits) +
    '</div>';
}

function HtmlPdfExportService_zipCells_(digits) {
  var parts = [];
  for (var i = 0; i < 7; i += 1) {
    if (i === 3) parts.push('<span class="zip-hyphen">-</span>');
    var cellClass = i < 3 ? 'zip-cell zip-cell-head' : 'zip-cell zip-cell-tail';
    parts.push('<span class="' + cellClass + '">' + HtmlPdfExportService_escapeHtml_(digits.charAt(i)) + '</span>');
  }
  return parts.join('');
}

function HtmlPdfExportService_zipVerticalCells_(digits) {
  var parts = [];
  for (var i = 0; i < 7; i += 1) {
    parts.push('<span class="zip-cell">' + HtmlPdfExportService_escapeHtml_(digits.charAt(i)) + '</span>');
  }
  return parts.join('');
}

function HtmlPdfExportService_envelopeMetrics_(template) {
  var size = HtmlPdfExportService_parseEnvelopeSize_(template.envelopeSize);
  var templateId = String(template.templateId || '');
  var page = HtmlPdfExportService_bestA4Page_(size);
  var pageWidthMm = page.widthMm;
  var pageHeightMm = page.heightMm;
  var envelopeScale = HtmlPdfExportService_roundScale_(page.scale);
  var envelopeDisplayWidthMm = HtmlPdfExportService_roundMm_(size.widthMm * envelopeScale);
  var envelopeDisplayHeightMm = HtmlPdfExportService_roundMm_(size.heightMm * envelopeScale);
  var guideAnchor = String(template.side || '') === '表面' ? 'top-right' : 'bottom-left';
  var envelopeLeftMm = HtmlPdfExportService_envelopeLeftMm_(guideAnchor, pageWidthMm, envelopeDisplayWidthMm);
  var envelopeTopMm = HtmlPdfExportService_envelopeTopMm_(guideAnchor, pageHeightMm, envelopeDisplayHeightMm);
  return {
    widthMm: size.widthMm,
    heightMm: size.heightMm,
    pageWidthMm: pageWidthMm,
    pageHeightMm: pageHeightMm,
    envelopeLeftMm: envelopeLeftMm,
    envelopeTopMm: envelopeTopMm,
    envelopeDisplayWidthMm: envelopeDisplayWidthMm,
    envelopeDisplayHeightMm: envelopeDisplayHeightMm,
    envelopeScale: envelopeScale,
    guideOnA4: true,
    guideAnchor: guideAnchor,
    guideLineThicknessMm: 0.6,
    envelopeName: template.envelopeName || HtmlPdfExportService_envelopeNameFromTemplateId_(templateId),
    horizontal: templateId === 'FRONT_YONAGA3' || size.widthMm > size.heightMm,
    zipTopMm: HtmlPdfExportService_frontZipTopMm_(template),
    zipRightMm: HtmlPdfExportService_frontZipRightMm_(template)
  };
}

function HtmlPdfExportService_envelopeLeftMm_(guideAnchor, pageWidthMm, envelopeDisplayWidthMm) {
  return guideAnchor === 'top-right' ? HtmlPdfExportService_roundMm_(pageWidthMm - envelopeDisplayWidthMm) : 0;
}

function HtmlPdfExportService_envelopeTopMm_(guideAnchor, pageHeightMm, envelopeDisplayHeightMm) {
  return guideAnchor === 'top-right' ? 0 : HtmlPdfExportService_roundMm_(pageHeightMm - envelopeDisplayHeightMm);
}

function HtmlPdfExportService_bestA4Page_(size) {
  var marginMm = 12;
  var portrait = HtmlPdfExportService_a4Candidate_(size, 210, 297, marginMm);
  var landscape = HtmlPdfExportService_a4Candidate_(size, 297, 210, marginMm);
  return landscape.scale > portrait.scale ? landscape : portrait;
}

function HtmlPdfExportService_a4Candidate_(size, pageWidthMm, pageHeightMm, marginMm) {
  var scale = Math.min(
    1,
    (pageWidthMm - marginMm * 2) / size.widthMm,
    (pageHeightMm - marginMm * 2) / size.heightMm
  );
  return {
    widthMm: pageWidthMm,
    heightMm: pageHeightMm,
    scale: scale
  };
}

function HtmlPdfExportService_envelopeNameFromTemplateId_(templateId) {
  if (String(templateId || '').indexOf('YONAGA3') >= 0) return '洋形長3号';
  if (String(templateId || '').indexOf('KAKU2') >= 0) return '角形2号';
  return '長形3号';
}

function HtmlPdfExportService_parseEnvelopeSize_(value) {
  var match = String(value || '').match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (match) {
    return { widthMm: Number(match[1]), heightMm: Number(match[2]) };
  }
  return { widthMm: 120, heightMm: 235 };
}

function HtmlPdfExportService_horizontalAddress_(recipient) {
  var parts = [recipient.addressLine1, recipient.addressLine2, recipient.addressLine3, recipient.addressLine4];
  var text = [];
  for (var i = 0; i < parts.length; i += 1) {
    if (parts[i]) text.push(AddressNormalizer_toAddressText(parts[i]));
  }
  return text.join(' ');
}

function HtmlPdfExportService_horizontalAddressLines_(addressLines, fit) {
  var parts = addressLines || [];
  var lines = [];
  for (var i = 0; i < parts.length; i += 1) {
    var text = AddressNormalizer_toAddressText(parts[i]);
    if (!text) continue;
    var indent = lines.length === 0 ? 0 : 1;
    var lineStyle = ['padding-left: ' + indent + 'em', 'box-sizing: border-box'];
    if (fit && fit.lineFontSizesPt) {
      lineStyle.push('font-size: ' + fit.lineFontSizesPt[lines.length] + 'pt');
      lineStyle.push('line-height: ' + fit.lineHeight);
    }
    lines.push(
      '<div class="h-address-line" style="' + lineStyle.join('; ') + ';">' +
      HtmlPdfExportService_escapeHtml_(text) +
      '</div>'
    );
  }
  return lines.join('');
}

function HtmlPdfExportService_compactLines_(lines) {
  var compact = [];
  for (var i = 0; i < lines.length; i += 1) {
    var text = AddressNormalizer_toAddressText(lines[i]);
    if (text) compact.push(text);
  }
  return compact;
}

function HtmlPdfExportService_recipientAddressLines_(recipient) {
  return HtmlPdfExportService_compactLines_([
    recipient && recipient.addressLine1,
    recipient && recipient.addressLine2,
    recipient && recipient.addressLine3,
    recipient && recipient.addressLine4
  ]).slice(0, 4);
}

function HtmlPdfExportService_verticalFrontLayout_(template, metrics, addressLineCount) {
  var addressFontPt = HtmlPdfExportService_addressFontSize_(template, metrics);
  var addressTopMm = metrics.widthMm >= 200 ? 30 : 28;
  var nameWidthMm = metrics.widthMm >= 200 ? 34 : 28;
  var nameLeftMm = HtmlPdfExportService_roundMm_(metrics.widthMm / 2 - nameWidthMm / 2);
  var addressColumnWidthMm = metrics.widthMm >= 200 ? 18 : 16;
  var addressRightMm = metrics.widthMm >= 200 ? 16 : 8;
  var addressLineGapMm = metrics.widthMm >= 200 ? 24 : 22;
  var lineCount = Math.max(1, Math.min(4, Number(addressLineCount) || 1));
  var columnGapMm = addressLineGapMm - addressColumnWidthMm;
  var nameRightMm = nameLeftMm + nameWidthMm;
  var availableAddressWidthMm = Math.max(addressColumnWidthMm, metrics.widthMm - addressRightMm - nameRightMm);
  var baseAddressWidthMm = addressColumnWidthMm * lineCount + columnGapMm * Math.max(0, lineCount - 1);
  if (baseAddressWidthMm > availableAddressWidthMm && lineCount > 1) {
    var minColumnGapMm = metrics.widthMm >= 200 ? 3 : 1;
    var compactColumnWidthMm = (availableAddressWidthMm - minColumnGapMm * (lineCount - 1)) / lineCount;
    addressColumnWidthMm = Math.min(addressColumnWidthMm, Math.max(6, compactColumnWidthMm));
    columnGapMm = Math.max(0, Math.min(columnGapMm, (availableAddressWidthMm - addressColumnWidthMm * lineCount) / (lineCount - 1)));
    addressLineGapMm = addressColumnWidthMm + columnGapMm;
  }
  addressColumnWidthMm = HtmlPdfExportService_roundMm_(addressColumnWidthMm);
  if (lineCount > 1) {
    addressLineGapMm = Math.min(addressLineGapMm, (availableAddressWidthMm - addressColumnWidthMm) / (lineCount - 1));
  }
  return {
    addressColumnWidthMm: addressColumnWidthMm,
    addressRightMm: addressRightMm,
    addressLineGapMm: HtmlPdfExportService_roundMm_(addressLineGapMm),
    addressTopMm: addressTopMm,
    nameWidthMm: nameWidthMm,
    nameTopMm: HtmlPdfExportService_roundMm_(addressTopMm + HtmlPdfExportService_fontPtToMm_(addressFontPt)),
    nameLeftMm: nameLeftMm
  };
}

function HtmlPdfExportService_verticalFrontAddressFit_(lines, template, metrics, layout, addressBottomMm) {
  var baseFontPt = HtmlPdfExportService_addressFontSize_(template, metrics);
  var columnMaxFontPt = HtmlPdfExportService_verticalColumnMaxFontSizePt_(layout.addressColumnWidthMm);
  var maxFontPt = Math.min(baseFontPt, columnMaxFontPt);
  var minLineHeight = HtmlPdfExportService_frontAddressMinLineHeight_();
  var baseLineHeight = HtmlPdfExportService_frontAddressLineHeight_();
  var charCount = 1;
  var paddingEm = 1;
  for (var i = 0; i < lines.length; i += 1) {
    charCount = Math.max(charCount, AddressNormalizer_toVerticalText(lines[i] || '').length);
    paddingEm = Math.max(paddingEm, i + 1);
  }
  var availableMm = Math.max(1, metrics.heightMm - layout.addressTopMm - addressBottomMm);
  var baseFontMm = HtmlPdfExportService_fontPtToMm_(maxFontPt);
  var lineHeight = baseLineHeight;
  var fontSizePt = maxFontPt;

  if (baseFontMm * (paddingEm + charCount * baseLineHeight) > availableMm) {
    lineHeight = (availableMm / baseFontMm - paddingEm) / charCount;
    if (lineHeight < minLineHeight) {
      lineHeight = minLineHeight;
      fontSizePt = Math.min(maxFontPt, availableMm / (0.352778 * (paddingEm + charCount * lineHeight)));
    }
  }

  var hardMinFontPt = Math.min(maxFontPt, HtmlPdfExportService_frontAddressHardMinFontSize_(metrics));
  return {
    fontSizePt: HtmlPdfExportService_roundPt_(Math.max(hardMinFontPt, Math.min(maxFontPt, fontSizePt))),
    lineHeight: HtmlPdfExportService_roundRatio_(Math.max(minLineHeight, Math.min(baseLineHeight, lineHeight)))
  };
}

function HtmlPdfExportService_verticalRecipientFit_(template, metrics, layout, bottomMm, title, displayName) {
  var fit = HtmlPdfExportService_verticalNameFit_({
    metrics: metrics,
    topMm: layout.nameTopMm,
    bottomMm: bottomMm,
    columnWidthMm: layout.nameWidthMm,
    baseNameFontSizePt: HtmlPdfExportService_nameFontSize_(template, metrics),
    defaultLineHeight: HtmlPdfExportService_frontNameLineHeight_(),
    preferredLineHeight: HtmlPdfExportService_frontNamePreferredLineHeight_(),
    minLineHeight: HtmlPdfExportService_frontNameMinLineHeight_(),
    preferredMinFontSizePt: HtmlPdfExportService_frontNamePreferredMinFontSize_(metrics),
    minFontSizePt: HtmlPdfExportService_frontNameHardMinFontSize_(metrics),
    indentEm: 1,
    title: title,
    displayName: displayName
  });
  return fit;
}

function HtmlPdfExportService_verticalNameFit_(options) {
  var metrics = options.metrics;
  var titleText = AddressNormalizer_toVerticalText(options.title || '');
  var nameText = AddressNormalizer_toVerticalDisplayText(options.displayName || '');
  var titleChars = titleText.length;
  var nameChars = Math.max(1, nameText.length);
  var gapChars = titleChars && nameText.length ? 1 : 0;
  var titleScale = titleChars ? HtmlPdfExportService_titleFontScale_() : 0;
  var minTitleScale = HtmlPdfExportService_titleFontMinScale_();
  var baseNameFontPt = Number(options.baseNameFontSizePt || 1);
  var columnMaxFontPt = options.columnWidthMm
    ? HtmlPdfExportService_verticalColumnMaxFontSizePt_(options.columnWidthMm)
    : baseNameFontPt;
  var maxNameFontPt = Math.min(baseNameFontPt, columnMaxFontPt);
  var minFontPt = Math.min(maxNameFontPt, Math.max(1, Number(options.minFontSizePt || 1)));
  var defaultLineHeight = Number(options.defaultLineHeight || 1);
  var preferredLineHeight = Number(options.preferredLineHeight || defaultLineHeight);
  var minLineHeight = Number(options.minLineHeight || preferredLineHeight);
  var indentEm = Number(options.indentEm || 0);
  var availableMm = Math.max(1, metrics.heightMm - Number(options.topMm || 0) - Number(options.bottomMm || 0));
  var nameFontPt = maxNameFontPt;
  var lineHeight = defaultLineHeight;
  var weightedChars = HtmlPdfExportService_roleNameWeightedChars_(nameChars, titleChars, gapChars, titleScale);
  var fontScale = 1;

  if (HtmlPdfExportService_verticalRecipientNeededMm_(nameFontPt, indentEm, weightedChars, lineHeight, 0) > availableMm * 1.01) {
    lineHeight = preferredLineHeight;
    fontScale = HtmlPdfExportService_fitScale_(
      availableMm,
      HtmlPdfExportService_verticalRecipientNeededMm_(maxNameFontPt, indentEm, weightedChars, lineHeight, 0)
    );
    nameFontPt = maxNameFontPt * fontScale;

    if (titleChars && options.preferredMinFontSizePt && nameFontPt < options.preferredMinFontSizePt) {
      var scaleForPreferred = HtmlPdfExportService_titleScaleForPreferredNameFont_(
        availableMm,
        indentEm,
        nameChars,
        titleChars + gapChars,
        lineHeight,
        0,
        options.preferredMinFontSizePt
      );
      titleScale = Math.max(minTitleScale, Math.min(HtmlPdfExportService_titleFontScale_(), scaleForPreferred));
      weightedChars = HtmlPdfExportService_roleNameWeightedChars_(nameChars, titleChars, gapChars, titleScale);
      fontScale = HtmlPdfExportService_fitScale_(
        availableMm,
        HtmlPdfExportService_verticalRecipientNeededMm_(maxNameFontPt, indentEm, weightedChars, lineHeight, 0)
      );
      nameFontPt = maxNameFontPt * fontScale;
    }

    if (options.preferredMinFontSizePt && nameFontPt < options.preferredMinFontSizePt && fontScale < HtmlPdfExportService_minNameScaleBeforeLineTightening_()) {
      lineHeight = minLineHeight;
      fontScale = HtmlPdfExportService_fitScale_(
        availableMm,
        HtmlPdfExportService_verticalRecipientNeededMm_(maxNameFontPt, indentEm, weightedChars, lineHeight, 0)
      );
      nameFontPt = maxNameFontPt * fontScale;
    }

    if (nameFontPt < minFontPt && fontScale < HtmlPdfExportService_minNameScaleBeforeLineTightening_()) {
      var lineHeightForMinFont = HtmlPdfExportService_verticalRecipientLineHeightFor_(availableMm, minFontPt, indentEm, weightedChars, 0);
      if (lineHeightForMinFont >= minLineHeight) {
        nameFontPt = minFontPt;
        lineHeight = Math.min(preferredLineHeight, lineHeightForMinFont);
        fontScale = HtmlPdfExportService_fitScale_(nameFontPt, maxNameFontPt);
      } else {
        lineHeight = minLineHeight;
        fontScale = HtmlPdfExportService_fitScale_(
          availableMm,
          HtmlPdfExportService_verticalRecipientNeededMm_(maxNameFontPt, indentEm, weightedChars, lineHeight, 0)
        );
        nameFontPt = maxNameFontPt * fontScale;
      }
    }
  }

  nameFontPt = HtmlPdfExportService_roundPt_(Math.max(1, Math.min(maxNameFontPt, nameFontPt)));
  lineHeight = HtmlPdfExportService_roundRatio_(Math.max(minLineHeight, Math.min(defaultLineHeight, lineHeight)));
  return {
    topMm: HtmlPdfExportService_roundMm_(Number(options.topMm || 0)),
    nameFontSizePt: nameFontPt,
    titleFontSizePt: HtmlPdfExportService_roundPt_(nameFontPt * (titleScale || HtmlPdfExportService_titleFontScale_())),
    titleScale: HtmlPdfExportService_roundRatio_(titleScale || HtmlPdfExportService_titleFontScale_()),
    fontScale: HtmlPdfExportService_roundRatio_(HtmlPdfExportService_fitScale_(nameFontPt, maxNameFontPt)),
    lineHeight: lineHeight,
    indentMm: HtmlPdfExportService_roundMm_(HtmlPdfExportService_fontPtToMm_(nameFontPt) * indentEm),
    defaultNameFontSizePt: baseNameFontPt,
    defaultLineHeight: defaultLineHeight
  };
}

function HtmlPdfExportService_roleNameWeightedChars_(nameChars, titleChars, gapChars, titleScale) {
  return Math.max(1, nameChars + (titleChars + gapChars) * (titleScale || 0));
}

function HtmlPdfExportService_verticalRecipientFitForTop_(topMm, bottomMm, metrics, baseNameFontPt, baseLineHeight, minLineHeight, titleChars, nameChars, gapMm) {
  var availableMm = Math.max(1, metrics.heightMm - topMm - bottomMm);
  var titleScale = titleChars ? HtmlPdfExportService_titleFontScale_() : 0;
  var minTitleScale = HtmlPdfExportService_titleFontMinScale_();
  var preferredLineHeight = titleChars ? HtmlPdfExportService_frontNamePreferredLineHeight_() : baseLineHeight;
  var preferredMinFontPt = HtmlPdfExportService_frontNamePreferredMinFontSize_(metrics);
  var lineHeight = baseLineHeight;
  var nameFontSizePt = baseNameFontPt;
  var weightedChars = Math.max(1, nameChars + titleChars * titleScale);
  var baseNeededMm = HtmlPdfExportService_verticalRecipientNeededMm_(baseNameFontPt, 1, weightedChars, baseLineHeight, gapMm);

  if (baseNeededMm > availableMm) {
    lineHeight = preferredLineHeight;
    nameFontSizePt = HtmlPdfExportService_verticalRecipientFontFor_(availableMm, 1, weightedChars, lineHeight, gapMm);
    if (titleChars && nameFontSizePt < preferredMinFontPt) {
      var scaleForPreferred = HtmlPdfExportService_titleScaleForPreferredNameFont_(availableMm, 1, nameChars, titleChars, lineHeight, gapMm, preferredMinFontPt);
      titleScale = Math.max(minTitleScale, Math.min(HtmlPdfExportService_titleFontScale_(), scaleForPreferred));
      weightedChars = Math.max(1, nameChars + titleChars * titleScale);
      nameFontSizePt = HtmlPdfExportService_verticalRecipientFontFor_(availableMm, 1, weightedChars, lineHeight, gapMm);
    }
    if (nameFontSizePt < preferredMinFontPt) {
      nameFontSizePt = Math.min(baseNameFontPt, preferredMinFontPt);
      lineHeight = HtmlPdfExportService_verticalRecipientLineHeightFor_(availableMm, nameFontSizePt, 1, weightedChars, gapMm);
      if (lineHeight < minLineHeight) {
        lineHeight = minLineHeight;
        nameFontSizePt = HtmlPdfExportService_verticalRecipientFontFor_(availableMm, 1, weightedChars, lineHeight, gapMm);
      }
    }
  }

  return {
    topMm: HtmlPdfExportService_roundMm_(topMm),
    nameFontSizePt: HtmlPdfExportService_roundPt_(Math.max(HtmlPdfExportService_frontNameHardMinFontSize_(metrics), Math.min(baseNameFontPt, nameFontSizePt))),
    titleScale: HtmlPdfExportService_roundRatio_(titleScale || HtmlPdfExportService_titleFontScale_()),
    lineHeight: HtmlPdfExportService_roundRatio_(Math.max(minLineHeight, Math.min(baseLineHeight, lineHeight)))
  };
}

function HtmlPdfExportService_verticalColumnMaxFontSizePt_(columnWidthMm) {
  return Number(columnWidthMm || 0) / 0.352778 * 0.95;
}

function HtmlPdfExportService_verticalRecipientNeededMm_(fontPt, indentEm, weightedChars, lineHeight, gapMm) {
  return HtmlPdfExportService_fontPtToMm_(fontPt) * (indentEm + weightedChars * lineHeight) + gapMm;
}

function HtmlPdfExportService_verticalRecipientFontFor_(availableMm, indentEm, weightedChars, lineHeight, gapMm) {
  return Math.max(1, (availableMm - gapMm) / (0.352778 * (indentEm + weightedChars * lineHeight)));
}

function HtmlPdfExportService_verticalRecipientLineHeightFor_(availableMm, fontPt, indentEm, weightedChars, gapMm) {
  var fontMm = HtmlPdfExportService_fontPtToMm_(fontPt);
  return ((availableMm - gapMm) / fontMm - indentEm) / weightedChars;
}

function HtmlPdfExportService_titleScaleForPreferredNameFont_(availableMm, indentEm, nameChars, titleChars, lineHeight, gapMm, preferredNameFontPt) {
  if (!titleChars) return HtmlPdfExportService_titleFontScale_();
  var capacityEm = (availableMm - gapMm) / HtmlPdfExportService_fontPtToMm_(preferredNameFontPt);
  return ((capacityEm - indentEm) / lineHeight - nameChars) / titleChars;
}

function HtmlPdfExportService_horizontalBackLayout_(metrics) {
  var addressFontPt = HtmlPdfExportService_horizontalSenderAddressFontSize_({ templateId: 'BACK_YONAGA3' }, metrics);
  var zipLeftMm = HtmlPdfExportService_roundMm_(metrics.widthMm * 0.535);
  var addressLeftMm = HtmlPdfExportService_roundMm_(zipLeftMm + 6.4 + HtmlPdfExportService_fontPtToMm_(addressFontPt) * 1.1);
  return {
    zipLeftMm: zipLeftMm,
    zipTopMm: HtmlPdfExportService_roundMm_(metrics.heightMm * 0.53),
    addressLeftMm: addressLeftMm,
    addressTopMm: HtmlPdfExportService_roundMm_(metrics.heightMm * 0.555),
    addressLineGapMm: HtmlPdfExportService_roundMm_(HtmlPdfExportService_fontPtToMm_(addressFontPt) * 1.45),
    blockRightMm: 24,
    nameGapMm: 7
  };
}

function HtmlPdfExportService_horizontalBackNameTopMm_(layout, addressLineCount) {
  var lines = Math.max(1, addressLineCount || 0);
  return HtmlPdfExportService_roundMm_(layout.addressTopMm + layout.addressLineGapMm * lines + layout.nameGapMm);
}

function HtmlPdfExportService_horizontalBackFit_(template, metrics, layout, addressLines, title, displayName) {
  var defaultAddressFontPt = HtmlPdfExportService_horizontalSenderAddressFontSize_(template, metrics);
  var defaultAddressLineHeight = HtmlPdfExportService_horizontalSenderAddressLineHeight_();
  var defaultNameFontPt = HtmlPdfExportService_horizontalSenderNameFontSize_(template, metrics);
  var defaultNameLineHeight = HtmlPdfExportService_horizontalSenderNameLineHeight_();
  var textWidthMm = Math.max(1, metrics.widthMm - layout.addressLeftMm - layout.blockRightMm);
  var lineFontSizes = [];
  var parts = addressLines || [];
  for (var i = 0; i < parts.length; i += 1) {
    var lineFontPt = HtmlPdfExportService_fitHorizontalFontSize_(
      defaultAddressFontPt,
      HtmlPdfExportService_horizontalBackAddressHardMinFontSize_(metrics),
      textWidthMm,
      HtmlPdfExportService_horizontalTextWeight_(parts[i])
    );
    lineFontSizes.push(lineFontPt);
  }
  if (!lineFontSizes.length) lineFontSizes.push(defaultAddressFontPt);

  var addressLineGapMm = layout.addressLineGapMm;
  var nameTopMm = HtmlPdfExportService_roundMm_(layout.addressTopMm + addressLineGapMm * Math.max(1, parts.length || 0) + layout.nameGapMm);
  var nameFit = HtmlPdfExportService_horizontalNameFit_({
    baseNameFontSizePt: defaultNameFontPt,
    minNameFontSizePt: HtmlPdfExportService_horizontalBackNameHardMinFontSize_(metrics),
    textWidthMm: textWidthMm,
    lineHeight: defaultNameLineHeight,
    availableHeightMm: Math.max(1, metrics.heightMm - nameTopMm - 6),
    title: title,
    displayName: displayName
  });

  return {
    addressLineFontSizesPt: lineFontSizes,
    addressLineGapMm: addressLineGapMm,
    addressLineHeight: defaultAddressLineHeight,
    defaultAddressFontSizePt: defaultAddressFontPt,
    defaultAddressLineHeight: defaultAddressLineHeight,
    nameTopMm: nameTopMm,
    nameFontSizePt: nameFit.nameFontSizePt,
    titleFontSizePt: nameFit.titleFontSizePt,
    titleScale: nameFit.titleScale,
    fontScale: nameFit.fontScale,
    lineHeight: nameFit.lineHeight,
    nameLineHeight: defaultNameLineHeight,
    defaultNameFontSizePt: defaultNameFontPt,
    defaultNameLineHeight: defaultNameLineHeight
  };
}

function HtmlPdfExportService_backLayout_(template, metrics, addressLineCount) {
  var layout;
  if (metrics.widthMm < 200) {
    layout = {
      zipLeftMm: 12,
      zipTopMm: 124,
      addressTopMm: 136,
      addressColumnWidthMm: 8.5,
      addressLeftBaseMm: 50.5,
      addressLineGapMm: 10,
      nameColumnWidthMm: 16,
      nameLeftMm: 22
    };
    return HtmlPdfExportService_fitBackAddressColumns_(layout, metrics, addressLineCount);
  }
  var centerMm = Math.round(metrics.widthMm / 2);
  var zipWidthMm = HtmlPdfExportService_zipFrameWidthMm_(template);
  var zipLeftMm = Math.max(18, centerMm - zipWidthMm);
  var zipTopMm = Math.round(metrics.heightMm * 0.52);
  if (String(template.templateId || '') === 'BACK_KAKU2') {
    layout = {
      zipLeftMm: zipLeftMm,
      zipTopMm: zipTopMm,
      addressTopMm: zipTopMm + 24,
      addressColumnWidthMm: 14,
      addressLeftBaseMm: centerMm - 18,
      addressLineGapMm: 18,
      nameColumnWidthMm: 32,
      nameLeftMm: Math.max(24, centerMm - 78)
    };
    return HtmlPdfExportService_fitBackAddressColumns_(layout, metrics, addressLineCount);
  }
  var addressColumnWidthMm = 10;
  layout = {
    zipLeftMm: zipLeftMm,
    zipTopMm: zipTopMm,
    addressTopMm: zipTopMm + 14,
    addressColumnWidthMm: addressColumnWidthMm,
    addressLeftBaseMm: centerMm - addressColumnWidthMm - 2,
    addressLineGapMm: 13,
    nameColumnWidthMm: 22,
    nameLeftMm: Math.max(18, centerMm - 58)
  };
  return HtmlPdfExportService_fitBackAddressColumns_(layout, metrics, addressLineCount);
}

function HtmlPdfExportService_fitBackAddressColumns_(layout, metrics, addressLineCount) {
  var lineCount = Math.max(1, Math.min(4, Number(addressLineCount) || 1));
  if (lineCount <= 2) return layout;

  var out = {};
  var keys = Object.keys(layout);
  for (var i = 0; i < keys.length; i += 1) out[keys[i]] = layout[keys[i]];

  var centerMm = Math.round(metrics.widthMm / 2);
  var nameRightMm = out.nameLeftMm + out.nameColumnWidthMm;
  var availableMm = Math.max(out.addressColumnWidthMm, centerMm - nameRightMm);
  var minColumnWidthMm = metrics.widthMm >= 200 ? 9 : 5;
  var compactColumnWidthMm = Math.min(out.addressColumnWidthMm, availableMm / lineCount);
  out.addressColumnWidthMm = HtmlPdfExportService_roundMm_(Math.max(minColumnWidthMm, compactColumnWidthMm));
  out.addressLeftBaseMm = HtmlPdfExportService_roundMm_(centerMm - out.addressColumnWidthMm);
  out.addressLineGapMm = HtmlPdfExportService_roundMm_(
    Math.max(out.addressColumnWidthMm, (out.addressLeftBaseMm - nameRightMm) / Math.max(1, lineCount - 1))
  );
  return out;
}

function HtmlPdfExportService_backTextBottomMm_(metrics, layout, primaryAddressChars, addressFontPt, lineHeight) {
  var charCount = Math.max(1, primaryAddressChars || 0);
  var heightMm = HtmlPdfExportService_verticalTextHeightMm_(charCount, addressFontPt, lineHeight || HtmlPdfExportService_senderAddressLineHeight_());
  return HtmlPdfExportService_roundMm_(Math.max(8, metrics.heightMm - layout.addressTopMm - heightMm));
}

function HtmlPdfExportService_backAddressFit_(lines, template, metrics, layout, textBottomMm) {
  var baseFontPt = HtmlPdfExportService_senderAddressFontSize_(template, metrics);
  var columnMaxFontPt = HtmlPdfExportService_verticalColumnMaxFontSizePt_(layout.addressColumnWidthMm);
  var maxFontPt = Math.min(baseFontPt, columnMaxFontPt);
  var baseLineHeight = HtmlPdfExportService_senderAddressLineHeight_();
  var minLineHeight = HtmlPdfExportService_backAddressMinLineHeight_();
  var charCount = HtmlPdfExportService_maxVerticalTextLength_(lines);
  var availableMm = Math.max(1, metrics.heightMm - layout.addressTopMm - textBottomMm);
  var lineHeight = baseLineHeight;
  var fontSizePt = maxFontPt;
  var baseNeededMm = HtmlPdfExportService_verticalTextHeightMm_(charCount, fontSizePt, baseLineHeight);

  if (baseNeededMm > availableMm * 1.01) {
    lineHeight = availableMm / (HtmlPdfExportService_fontPtToMm_(fontSizePt) * Math.max(1, charCount));
    if (lineHeight < minLineHeight) {
      lineHeight = minLineHeight;
      fontSizePt = Math.min(fontSizePt, availableMm / (0.352778 * Math.max(1, charCount) * lineHeight));
    }
  }

  return {
    fontSizePt: HtmlPdfExportService_roundPt_(Math.max(HtmlPdfExportService_backAddressHardMinFontSize_(metrics), Math.min(maxFontPt, fontSizePt))),
    lineHeight: HtmlPdfExportService_roundRatio_(Math.max(minLineHeight, Math.min(baseLineHeight, lineHeight))),
    defaultFontSizePt: baseFontPt,
    defaultLineHeight: baseLineHeight
  };
}

function HtmlPdfExportService_verticalSenderFit_(template, metrics, layout, textBottomMm, title, displayName) {
  var hasTitle = String(title || '').trim() !== '';
  return HtmlPdfExportService_verticalNameFit_({
    metrics: metrics,
    topMm: layout.addressTopMm,
    bottomMm: textBottomMm,
    columnWidthMm: layout.nameColumnWidthMm,
    baseNameFontSizePt: HtmlPdfExportService_senderNameFontSize_(template, metrics),
    defaultLineHeight: hasTitle ? HtmlPdfExportService_senderNameLineHeight_() : 1,
    preferredLineHeight: hasTitle ? HtmlPdfExportService_backNamePreferredLineHeight_() : 1,
    minLineHeight: hasTitle ? HtmlPdfExportService_backNameMinLineHeight_() : 1,
    minFontSizePt: HtmlPdfExportService_backNameHardMinFontSize_(metrics),
    indentEm: 2,
    title: title,
    displayName: displayName
  });
}

function HtmlPdfExportService_maxVerticalTextLength_(lines) {
  var maxChars = 0;
  var parts = lines || [];
  for (var i = 0; i < parts.length; i += 1) {
    maxChars = Math.max(maxChars, AddressNormalizer_toVerticalText(parts[i] || '').length);
  }
  return Math.max(1, maxChars);
}

function HtmlPdfExportService_verticalTextHeightMm_(charCount, fontPt, lineHeight) {
  return charCount * fontPt * 0.352778 * lineHeight;
}

function HtmlPdfExportService_fontPtToMm_(fontPt) {
  return fontPt * 0.352778;
}

function HtmlPdfExportService_zipFrameWidthMm_(template) {
  return HtmlPdfExportService_zipCellWidthMm_(template) * 7 +
    HtmlPdfExportService_zipHyphenWidthMm_(template) +
    HtmlPdfExportService_zipGapMm_(template) * 7;
}

function HtmlPdfExportService_zipFrameHeightMm_() {
  return 7.2 * 7;
}

function HtmlPdfExportService_verticalZipFrameHeightMm_() {
  return 6.8 * 7;
}

function HtmlPdfExportService_horizontalFrontZipLayout_(metrics) {
  return {
    zipTopMm: HtmlPdfExportService_roundMm_(metrics.heightMm - HtmlPdfExportService_verticalZipFrameHeightMm_() - 12),
    zipRightMm: 8
  };
}

function HtmlPdfExportService_horizontalFrontTextLayout_(template, metrics) {
  var addressFontPt = HtmlPdfExportService_horizontalAddressFontSize_(template, metrics);
  var nameFontPt = HtmlPdfExportService_horizontalNameFontSize_(template, metrics);
  var addressLeftMm = HtmlPdfExportService_roundMm_(Math.max(24, metrics.widthMm * 0.12));
  var addressRightMm = Math.round(metrics.widthMm * 0.18);
  return {
    addressTopMm: Math.max(8, Math.round(metrics.heightMm * 0.085)),
    addressLeftMm: addressLeftMm,
    addressRightMm: addressRightMm,
    nameTopMm: HtmlPdfExportService_roundMm_((metrics.heightMm - HtmlPdfExportService_fontPtToMm_(nameFontPt) * 1.1) / 2),
    nameLeftMm: HtmlPdfExportService_roundMm_(addressLeftMm + HtmlPdfExportService_fontPtToMm_(addressFontPt)),
    nameRightMm: addressRightMm
  };
}

function HtmlPdfExportService_horizontalFrontAddressFit_(lines, template, metrics, layout, addressBottomMm) {
  var baseFontPt = HtmlPdfExportService_horizontalAddressFontSize_(template, metrics);
  var minLineHeight = HtmlPdfExportService_horizontalAddressMinLineHeight_();
  var baseLineHeight = HtmlPdfExportService_horizontalAddressLineHeight_();
  var parts = lines || [];
  var lineCount = Math.max(1, parts.length);
  var addressWidthMm = Math.max(1, metrics.widthMm - layout.addressLeftMm - layout.addressRightMm);
  var availableMm = Math.max(1, addressBottomMm - layout.addressTopMm);
  var lineFontSizes = [];
  var fontMmSum = 0;
  var lineHeight = baseLineHeight;
  var maxFontSizePt = 1;
  for (var i = 0; i < parts.length; i += 1) {
    var textWeight = HtmlPdfExportService_horizontalTextWeight_(parts[i]);
    if (i > 0) textWeight += 1;
    var widthFontPt = addressWidthMm / (0.352778 * textWeight * HtmlPdfExportService_horizontalAddressTextFitSafety_());
    var lineFontPt = HtmlPdfExportService_roundPt_(Math.max(Math.min(widthFontPt, HtmlPdfExportService_horizontalAddressHardMinFontSize_(metrics)), Math.min(baseFontPt, widthFontPt)));
    lineFontSizes.push(lineFontPt);
    maxFontSizePt = Math.max(maxFontSizePt, lineFontPt);
    fontMmSum += HtmlPdfExportService_fontPtToMm_(lineFontPt);
  }
  if (!lineFontSizes.length) {
    lineFontSizes.push(baseFontPt);
    maxFontSizePt = baseFontPt;
    fontMmSum = HtmlPdfExportService_fontPtToMm_(baseFontPt);
  }

  if (fontMmSum * baseLineHeight > availableMm) {
    lineHeight = availableMm / fontMmSum;
    if (lineHeight < minLineHeight) {
      lineHeight = minLineHeight;
      var scale = availableMm / (fontMmSum * lineHeight);
      for (var j = 0; j < lineFontSizes.length; j += 1) {
        lineFontSizes[j] = HtmlPdfExportService_roundPt_(Math.max(HtmlPdfExportService_horizontalAddressHardMinFontSize_(metrics), lineFontSizes[j] * scale));
      }
      maxFontSizePt = Math.max.apply(null, lineFontSizes);
    }
  }

  return {
    fontSizePt: HtmlPdfExportService_roundPt_(maxFontSizePt),
    lineFontSizesPt: lineFontSizes,
    lineHeight: HtmlPdfExportService_roundRatio_(Math.max(minLineHeight, Math.min(baseLineHeight, lineHeight)))
  };
}

function HtmlPdfExportService_horizontalRecipientFit_(template, metrics, layout, title, displayName) {
  return HtmlPdfExportService_horizontalNameFit_({
    baseNameFontSizePt: HtmlPdfExportService_horizontalNameFontSize_(template, metrics),
    minNameFontSizePt: HtmlPdfExportService_horizontalNameHardMinFontSize_(metrics),
    textWidthMm: Math.max(1, metrics.widthMm - layout.nameLeftMm - layout.nameRightMm),
    lineHeight: HtmlPdfExportService_horizontalNameLineHeight_(),
    title: title,
    displayName: displayName
  });
}

function HtmlPdfExportService_horizontalNameFit_(options) {
  var baseNameFontPt = Number(options.baseNameFontSizePt || 1);
  var minNameFontPt = Math.min(baseNameFontPt, Math.max(1, Number(options.minNameFontSizePt || 1)));
  var lineHeight = Number(options.lineHeight || 1);
  var textWidthMm = Math.max(1, Number(options.textWidthMm || 1));
  var titleText = String(options.title || '').trim().replace(/\s+/g, ' ');
  var nameText = String(options.displayName || '').trim().replace(/\s+/g, ' ');
  var titleWeight = titleText ? HtmlPdfExportService_horizontalTextWeight_(titleText) : 0;
  var nameWeight = nameText ? HtmlPdfExportService_horizontalTextWeight_(nameText) : 1;
  var titleScale = titleWeight ? HtmlPdfExportService_titleFontScale_() : 0;
  var gapWeight = titleWeight && nameText ? 0.55 : 0;
  var combinedWeight = Math.max(1, nameWeight + titleWeight * titleScale + gapWeight);
  var fontScale = HtmlPdfExportService_fitScale_(
    textWidthMm,
    baseNameFontPt * 0.352778 * combinedWeight * HtmlPdfExportService_horizontalTextFitSafety_()
  );
  var nameFontPt = Math.max(minNameFontPt, baseNameFontPt * fontScale);
  if (titleWeight && nameFontPt <= minNameFontPt && fontScale < HtmlPdfExportService_minNameScaleBeforeTitleTightening_()) {
    titleScale = HtmlPdfExportService_horizontalTitleScaleForNameFont_(textWidthMm, nameFontPt, nameWeight, titleWeight, gapWeight);
    titleScale = Math.max(HtmlPdfExportService_titleFontMinScale_(), Math.min(HtmlPdfExportService_titleFontScale_(), titleScale));
    combinedWeight = Math.max(1, nameWeight + titleWeight * titleScale + gapWeight);
    fontScale = HtmlPdfExportService_fitScale_(
      textWidthMm,
      baseNameFontPt * 0.352778 * combinedWeight * HtmlPdfExportService_horizontalTextFitSafety_()
    );
    nameFontPt = Math.max(minNameFontPt, baseNameFontPt * fontScale);
  }
  if (options.availableHeightMm) {
    var heightScale = HtmlPdfExportService_fitScale_(
      Number(options.availableHeightMm),
      baseNameFontPt * 0.352778 * lineHeight
    );
    fontScale = Math.min(fontScale, heightScale);
    nameFontPt = Math.min(nameFontPt, baseNameFontPt * fontScale);
  }
  nameFontPt = HtmlPdfExportService_roundPt_(Math.max(1, Math.min(baseNameFontPt, nameFontPt)));
  return {
    nameFontSizePt: nameFontPt,
    titleFontSizePt: HtmlPdfExportService_roundPt_(nameFontPt * (titleScale || HtmlPdfExportService_titleFontScale_())),
    titleScale: HtmlPdfExportService_roundRatio_(titleScale || HtmlPdfExportService_titleFontScale_()),
    fontScale: HtmlPdfExportService_roundRatio_(HtmlPdfExportService_fitScale_(nameFontPt, baseNameFontPt)),
    lineHeight: lineHeight
  };
}

function HtmlPdfExportService_horizontalTitleScaleForNameFont_(widthMm, nameFontPt, nameWeight, titleWeight, gapWeight) {
  if (!titleWeight) return HtmlPdfExportService_titleFontScale_();
  var safety = HtmlPdfExportService_horizontalTextFitSafety_();
  var capacityWeight = widthMm / (0.352778 * nameFontPt * safety);
  return (capacityWeight - nameWeight - gapWeight) / titleWeight;
}

function HtmlPdfExportService_horizontalTextWeight_(value) {
  var text = String(value || '').trim().replace(/\s+/g, ' ');
  var weight = 0;
  for (var i = 0; i < text.length; i += 1) {
    var ch = text.charAt(i);
    if (/\s/.test(ch)) {
      weight += 0.45;
    } else if (/[\x00-\x7F]/.test(ch)) {
      weight += 0.62;
    } else {
      weight += 1;
    }
  }
  return Math.max(1, weight);
}

function HtmlPdfExportService_fitHorizontalFontSize_(baseFontPt, minFontPt, widthMm, textWeight) {
  var safety = HtmlPdfExportService_horizontalTextFitSafety_();
  var fitPt = widthMm / (0.352778 * Math.max(1, textWeight) * safety);
  return HtmlPdfExportService_roundPt_(Math.max(minFontPt, Math.min(baseFontPt, fitPt)));
}

function HtmlPdfExportService_fitScale_(available, required) {
  var availableValue = Math.max(0.1, Number(available) || 0.1);
  var requiredValue = Math.max(0.1, Number(required) || 0.1);
  return Math.max(0.05, Math.min(1, availableValue / requiredValue));
}

function HtmlPdfExportService_horizontalTextFitSafety_() {
  return 1.05;
}

function HtmlPdfExportService_horizontalAddressTextFitSafety_() {
  return 1;
}

function HtmlPdfExportService_appendFontStyleIfChanged_(styleParts, fontSizePt, defaultFontSizePt, lineHeight, defaultLineHeight) {
  if (HtmlPdfExportService_roundPt_(fontSizePt) !== HtmlPdfExportService_roundPt_(defaultFontSizePt)) {
    styleParts.push('font-size: ' + HtmlPdfExportService_roundPt_(fontSizePt) + 'pt');
  }
  if (HtmlPdfExportService_roundRatio_(lineHeight) !== HtmlPdfExportService_roundRatio_(defaultLineHeight)) {
    styleParts.push('line-height: ' + HtmlPdfExportService_roundRatio_(lineHeight));
  }
}

function HtmlPdfExportService_roundMm_(value) {
  return Math.round(Number(value) * 10) / 10;
}

function HtmlPdfExportService_roundScale_(value) {
  return Math.round(Number(value) * 1000) / 1000;
}

function HtmlPdfExportService_roundPt_(value) {
  return Math.round(Number(value) * 10) / 10;
}

function HtmlPdfExportService_roundRatio_(value) {
  return Math.round(Number(value) * 100) / 100;
}

function HtmlPdfExportService_verticalText_(value) {
  var text = AddressNormalizer_toVerticalText(value || '');
  var chars = [];
  for (var i = 0; i < text.length; i += 1) {
    chars.push(HtmlPdfExportService_escapeHtml_(text.charAt(i)));
  }
  return chars.join('<br>');
}

function HtmlPdfExportService_verticalJustifiedText_(value, className, styleText) {
  var text = AddressNormalizer_toVerticalDisplayText(value || '');
  var chars = [];
  var classAttr = className ? ' class="' + HtmlPdfExportService_escapeHtml_(className) + '"' : '';
  var styleAttr = styleText ? ' style="' + HtmlPdfExportService_escapeHtml_(styleText) + '"' : '';
  for (var i = 0; i < text.length; i += 1) {
    chars.push('<span' + classAttr + styleAttr + '>' + HtmlPdfExportService_escapeHtml_(text.charAt(i)) + '</span>');
  }
  return chars.join('');
}

function HtmlPdfExportService_verticalRecipientText_(title, displayName, fit) {
  return HtmlPdfExportService_verticalRoleNameText_(title, displayName, fit, {
    titleClass: 'front-recipient-title',
    nameClass: 'front-recipient-name'
  });
}

function HtmlPdfExportService_horizontalRecipientInlineText_(title, displayName, fit) {
  return HtmlPdfExportService_horizontalRoleNameText_(title, displayName, fit, {
    splitChars: true,
    noTitleJustify: true,
    titleClass: 'h-name-title',
    nameClass: 'h-name-person',
    titleWeight: 400,
    nameWeight: 700
  });
}

function HtmlPdfExportService_horizontalSenderNameText_(title, displayName, template, metrics, fit) {
  var senderFit = fit || {
    nameFontSizePt: HtmlPdfExportService_horizontalSenderNameFontSize_(template, metrics),
    titleFontSizePt: HtmlPdfExportService_roundPt_(HtmlPdfExportService_horizontalSenderNameFontSize_(template, metrics) * HtmlPdfExportService_titleFontScale_()),
    lineHeight: HtmlPdfExportService_horizontalSenderNameLineHeight_()
  };
  return HtmlPdfExportService_horizontalRoleNameText_(title, displayName, senderFit, {
    splitChars: false,
    noTitleJustify: false,
    titleWeight: 400,
    nameWeight: 600
  });
}

function HtmlPdfExportService_horizontalJustifiedText_(value) {
  var text = String(value || '').trim().replace(/\s+/g, ' ');
  var chars = [];
  for (var i = 0; i < text.length; i += 1) {
    chars.push('<span>' + HtmlPdfExportService_escapeHtml_(text.charAt(i)) + '</span>');
  }
  return chars.join('');
}

function HtmlPdfExportService_verticalSenderNameText_(title, displayName, template, metrics, fit) {
  var senderFit = fit || {
    nameFontSizePt: HtmlPdfExportService_senderNameFontSize_(template, metrics),
    titleFontSizePt: HtmlPdfExportService_roundPt_(HtmlPdfExportService_senderNameFontSize_(template, metrics) * HtmlPdfExportService_titleFontScale_()),
    lineHeight: HtmlPdfExportService_senderNameLineHeight_()
  };
  return HtmlPdfExportService_verticalRoleNameText_(title, displayName, senderFit, {
    titleWeight: 400,
    nameWeight: 600
  });
}

function HtmlPdfExportService_verticalRoleNameText_(title, displayName, fit, options) {
  var titleText = AddressNormalizer_toVerticalText(title || '');
  var nameText = AddressNormalizer_toVerticalDisplayText(displayName || '');
  if (!titleText) return HtmlPdfExportService_verticalJustifiedText_(nameText);
  var chars = [];
  var titleClass = options.titleClass ? ' class="' + HtmlPdfExportService_escapeHtml_(options.titleClass) + '"' : '';
  var nameClass = options.nameClass ? ' class="' + HtmlPdfExportService_escapeHtml_(options.nameClass) + '"' : '';
  var titleStyle = 'font-size: ' + fit.titleFontSizePt + 'pt; line-height: ' + fit.lineHeight + ';';
  var nameStyle = 'font-size: ' + fit.nameFontSizePt + 'pt; line-height: ' + fit.lineHeight + ';';
  if (options.titleWeight !== undefined) titleStyle += ' font-weight: ' + options.titleWeight + ';';
  if (options.nameWeight !== undefined) nameStyle += ' font-weight: ' + options.nameWeight + ';';
  for (var i = 0; i < titleText.length; i += 1) {
    chars.push('<span' + titleClass + ' style="' + titleStyle + '">' + HtmlPdfExportService_escapeHtml_(titleText.charAt(i)) + '</span>');
  }
  if (titleText && nameText) chars.push('<span' + titleClass + ' style="' + titleStyle + '"> </span>');
  for (var j = 0; j < nameText.length; j += 1) {
    chars.push('<span' + nameClass + ' style="' + nameStyle + '">' + HtmlPdfExportService_escapeHtml_(nameText.charAt(j)) + '</span>');
  }
  return chars.join('');
}

function HtmlPdfExportService_horizontalRoleNameText_(title, displayName, fit, options) {
  var titleText = String(title || '').trim().replace(/\s+/g, ' ');
  var nameText = String(displayName || '').trim().replace(/\s+/g, ' ');
  if (!titleText) {
    return options.noTitleJustify
      ? HtmlPdfExportService_horizontalJustifiedText_(nameText)
      : HtmlPdfExportService_escapeHtml_(nameText);
  }
  var titleClass = options.titleClass ? ' class="' + HtmlPdfExportService_escapeHtml_(options.titleClass) + '"' : '';
  var nameClass = options.nameClass ? ' class="' + HtmlPdfExportService_escapeHtml_(options.nameClass) + '"' : '';
  var titleStyle = 'font-size: ' + fit.titleFontSizePt + 'pt; line-height: ' + fit.lineHeight + '; font-weight: ' + options.titleWeight + ';';
  var nameStyle = 'font-size: ' + fit.nameFontSizePt + 'pt; line-height: ' + fit.lineHeight + '; font-weight: ' + options.nameWeight + ';';
  var chars = [];
  if (options.splitChars) {
    for (var i = 0; i < titleText.length; i += 1) {
      chars.push('<span' + titleClass + ' style="' + titleStyle + '">' + HtmlPdfExportService_escapeHtml_(titleText.charAt(i)) + '</span>');
    }
    if (nameText) chars.push('<span' + titleClass + ' style="' + titleStyle + '"> </span>');
    for (var j = 0; j < nameText.length; j += 1) {
      chars.push('<span' + nameClass + ' style="' + nameStyle + '">' + HtmlPdfExportService_escapeHtml_(nameText.charAt(j)) + '</span>');
    }
    return chars.join('');
  }
  return '<span' + titleClass + ' style="' + titleStyle + '">' +
    HtmlPdfExportService_escapeHtml_(titleText) +
    '</span>' +
    (nameText ? '<span' + titleClass + ' style="' + titleStyle + '"> </span><span' + nameClass + ' style="' + nameStyle + '">' + HtmlPdfExportService_escapeHtml_(nameText) + '</span>' : '');
}

function HtmlPdfExportService_defaultFont_() {
  try {
    return Config_getDefaultFont();
  } catch (err) {
    return 'Noto Serif JP';
  }
}

function HtmlPdfExportService_zipFontSize_(template) {
  if (HtmlPdfExportService_usesKaku2PostalFrame_(template)) return 18;
  return template.side === '裏面' ? 10 : 12;
}

function HtmlPdfExportService_frontZipTopMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 18 : 12;
}

function HtmlPdfExportService_frontZipRightMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 18 : 8;
}

function HtmlPdfExportService_zipCellWidthMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 10 : 5.6;
}

function HtmlPdfExportService_zipCellHeightMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 13.5 : 7.2;
}

function HtmlPdfExportService_zipCellLineHeightMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 13.1 : 7;
}

function HtmlPdfExportService_zipGapMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 1.5 : 0.8;
}

function HtmlPdfExportService_zipHyphenWidthMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 2.5 : 3.2;
}

function HtmlPdfExportService_zipHeadBorderWidthMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 0.7 : HtmlPdfExportService_zipTailBorderWidthMm_(template);
}

function HtmlPdfExportService_zipTailBorderWidthMm_(template) {
  return HtmlPdfExportService_usesKaku2PostalFrame_(template) ? 0.4 : 0.35;
}

function HtmlPdfExportService_usesKaku2PostalFrame_(template) {
  var templateId = String(template.templateId || '');
  return templateId === 'FRONT_KAKU2' || templateId === 'BACK_KAKU2';
}

function HtmlPdfExportService_verticalZipFontSize_(template) {
  if (String(template.templateId || '') === 'BACK_YONAGA3') return 12;
  return template.side === '裏面' ? 10 : 14;
}

function HtmlPdfExportService_addressFontSize_(template, metrics) {
  if (template.side === '裏面') return 8;
  return metrics.widthMm >= 200 ? 30 : 28;
}

function HtmlPdfExportService_nameFontSize_(template, metrics) {
  if (template.side === '裏面') return 10;
  return metrics.widthMm >= 200 ? 64 : 60;
}

function HtmlPdfExportService_titleFontSize_(template, metrics) {
  return HtmlPdfExportService_roundPt_(HtmlPdfExportService_nameFontSize_(template, metrics) * HtmlPdfExportService_titleFontScale_());
}

function HtmlPdfExportService_horizontalAddressFontSize_(template, metrics) {
  if (template.side === '裏面') return 12;
  return metrics.widthMm >= 200 ? 24 : 20;
}

function HtmlPdfExportService_horizontalNameFontSize_(template, metrics) {
  if (template.side === '裏面') return 24;
  return metrics.widthMm >= 200 ? 48 : 40;
}

function HtmlPdfExportService_horizontalTitleFontSize_(template, metrics) {
  return HtmlPdfExportService_roundPt_(HtmlPdfExportService_horizontalNameFontSize_(template, metrics) * HtmlPdfExportService_titleFontScale_());
}

function HtmlPdfExportService_horizontalAddressLineHeight_() {
  return 1.18;
}

function HtmlPdfExportService_horizontalAddressMinLineHeight_() {
  return 1.02;
}

function HtmlPdfExportService_horizontalAddressHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 12 : 10;
}

function HtmlPdfExportService_horizontalNameLineHeight_() {
  return 1.1;
}

function HtmlPdfExportService_horizontalNameHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 30 : 26;
}

function HtmlPdfExportService_titleFontScale_() {
  return 0.8;
}

function HtmlPdfExportService_titleFontMinScale_() {
  return 0.68;
}

function HtmlPdfExportService_minNameScaleBeforeLineTightening_() {
  return 0.68;
}

function HtmlPdfExportService_minNameScaleBeforeTitleTightening_() {
  return 0.72;
}

function HtmlPdfExportService_frontAddressMinLineHeight_() {
  return 0.78;
}

function HtmlPdfExportService_frontNameMinLineHeight_() {
  return 0.86;
}

function HtmlPdfExportService_frontNamePreferredLineHeight_() {
  return 0.94;
}

function HtmlPdfExportService_frontAddressHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 18 : 15;
}

function HtmlPdfExportService_frontNamePreferredMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 50 : 46;
}

function HtmlPdfExportService_frontNameHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 42 : 34;
}

function HtmlPdfExportService_frontRecipientIndentMm_(template, metrics) {
  return HtmlPdfExportService_roundMm_(HtmlPdfExportService_fontPtToMm_(HtmlPdfExportService_nameFontSize_(template, metrics)));
}

function HtmlPdfExportService_horizontalTitleTopMm_(textLayout, titleFontPt, lineHeight) {
  var titleHeightMm = HtmlPdfExportService_fontPtToMm_(titleFontPt) * lineHeight;
  return HtmlPdfExportService_roundMm_(Math.max(4, textLayout.nameTopMm - titleHeightMm - 3));
}

function HtmlPdfExportService_horizontalSenderAddressFontSize_(template, metrics) {
  return metrics.widthMm >= 200 ? 13 : 11.5;
}

function HtmlPdfExportService_horizontalSenderAddressLineHeight_() {
  return 1.32;
}

function HtmlPdfExportService_horizontalSenderNameFontSize_(template, metrics) {
  return HtmlPdfExportService_horizontalSenderAddressFontSize_(template, metrics) * 2;
}

function HtmlPdfExportService_horizontalSenderNameLineHeight_() {
  return 1.1;
}

function HtmlPdfExportService_horizontalBackAddressHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 4.8 : 4.5;
}

function HtmlPdfExportService_horizontalBackNameHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 5.2 : 4.8;
}

function HtmlPdfExportService_frontAddressLineHeight_() {
  return 0.92;
}

function HtmlPdfExportService_frontNameLineHeight_() {
  return 1;
}

function HtmlPdfExportService_senderAddressFontSize_(template, metrics) {
  if (String(template.templateId || '') === 'BACK_KAKU2') return 18;
  return metrics.widthMm >= 200 ? 13 : 11.5;
}

function HtmlPdfExportService_senderNameFontSize_(template, metrics) {
  return HtmlPdfExportService_senderAddressFontSize_(template, metrics) * 2;
}

function HtmlPdfExportService_senderAddressLineHeight_() {
  return 1.08;
}

function HtmlPdfExportService_senderNameLineHeight_() {
  return 1.16;
}

function HtmlPdfExportService_backAddressMinLineHeight_() {
  return 0.78;
}

function HtmlPdfExportService_backNameMinLineHeight_() {
  return 0.72;
}

function HtmlPdfExportService_backNamePreferredLineHeight_() {
  return 0.92;
}

function HtmlPdfExportService_backAddressHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 7.5 : 4.8;
}

function HtmlPdfExportService_backNameHardMinFontSize_(metrics) {
  return metrics.widthMm >= 200 ? 9 : 5.2;
}

function HtmlPdfExportService_escapeHtml_(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function HtmlPdfExportService_escapeCss_(value) {
  return String(value || '').replace(/["\\]/g, '');
}

// ===== DriveOutputService.gs =====
function DriveOutputService_ensureFolderStructure() {
  var root = DriveOutputService_getOrCreateFolderByName_('宛名自動作成', null);
  var output = DriveOutputService_getOrCreateChildFolder_(root, 'PDF');
  DriveOutputService_migrateLegacyFolderStructure_(root, output);
  return {
    root: root,
    output: output
  };
}

function DriveOutputService_savePdf(blob, fileName) {
  var settings = Config_getSettings();
  var outputRoot = settings.outputRootFolderId
    ? DriveApp.getFolderById(settings.outputRootFolderId)
    : DriveOutputService_ensureFolderStructure().output;
  return outputRoot.createFile(blob.setName(fileName));
}

function DriveOutputService_getOrCreateFolderByName_(name, parent) {
  if (parent) return DriveOutputService_getOrCreateChildFolder_(parent, name);
  var folders = DriveApp.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(name);
}

function DriveOutputService_getOrCreateChildFolder_(parent, name) {
  var folders = parent.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return parent.createFolder(name);
}

function DriveOutputService_migrateLegacyFolderStructure_(root, output) {
  DriveOutputService_moveLegacyFilesTo_(root, '00_Master', root);
  DriveOutputService_moveLegacyFilesTo_(root, '01_Output_PDF', output);
  DriveOutputService_trashLegacyFolderIfEmpty_(root, '02_Archive');
  DriveOutputService_trashLegacyFolderIfEmpty_(root, '03_Backup');
  DriveOutputService_trashLegacyFolderIfEmpty_(root, '99_Dev');
}

function DriveOutputService_moveLegacyFilesTo_(root, folderName, destination) {
  var folders = root.getFoldersByName(folderName);
  while (folders.hasNext()) {
    var folder = folders.next();
    DriveOutputService_moveFilesRecursively_(folder, destination);
    folder.setTrashed(true);
  }
}

function DriveOutputService_moveFilesRecursively_(folder, destination) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    files.next().moveTo(destination);
  }
  var folders = folder.getFolders();
  while (folders.hasNext()) {
    DriveOutputService_moveFilesRecursively_(folders.next(), destination);
  }
}

function DriveOutputService_trashLegacyFolderIfEmpty_(root, folderName) {
  var folders = root.getFoldersByName(folderName);
  while (folders.hasNext()) {
    var folder = folders.next();
    if (DriveOutputService_folderIsEmpty_(folder)) folder.setTrashed(true);
  }
}

function DriveOutputService_folderIsEmpty_(folder) {
  return !folder.getFiles().hasNext() && !folder.getFolders().hasNext();
}

// ===== JobService.gs =====
function JobService_createJobFromActiveSheet(templateId) {
  var ss = Config_getSpreadsheet();
  var sizeChoice = JobService_getPrintSetting_(ss, '出力テンプレート') || ELS.ENVELOPE_SIZE_CHOICES[0][0];
  var targetSelection = JobService_getPrintSetting_(ss, '印刷対象') || '';
  var targetSheetName = JobService_targetSheetFromSelection_(targetSelection) || ss.getActiveSheet().getName();
  var sizeId = JobService_envelopeSizeIdFromSelection_(sizeChoice);
  var printContent = JobService_printContentForTargetSheet_(targetSheetName);
  templateId = templateId || JobService_templateIdForSizeAndContent_(sizeId, printContent);
  if (!templateId) throw new Error('印刷シートで出力テンプレートを選択してください。');
  return JobService_createJob_(ss, targetSheetName, templateId, JobService_envelopeSizeLabelFromId_(sizeId) || sizeChoice);
}

function JobService_createJob_(ss, sheetName, templateId, templateChoice) {
  var template = LabelTemplateRepository_getTemplate(templateId);
  var targetType = JobService_targetTypeForSheet_(sheetName);
  if (!targetType) {
    throw new Error('個人_宛名_様_表面、法人_宛名_御中_表面、法人_宛名_様_表面、個人_差出人_裏面、法人_差出人_裏面 のいずれかで実行してください。');
  }
  JobService_validateTemplateForTarget_(template, sheetName);
  var job = {
    'ログ種別': '印刷ジョブ',
    jobId: JobService_newJobId_(),
    '対象': sheetName,
    '宛先種別': targetType,
    templateId: templateId,
    'テンプレート選択': JobService_templateLabelFromId_(templateId) || templateChoice || templateId,
    'ステータス': ELS.JOB_STATUS.PENDING,
    PDF_URL: '',
    '作成日時': new Date(),
    '実行日時': '',
    'メモ': ''
  };
  var jobSheet = SheetRepository_getOrCreateSheet(ss, ELS.SHEETS.LOG);
  var rowNumber = SheetRepository_appendObject(jobSheet, ELS.HEADERS.LOG, job);
  job._row = rowNumber;
  return job;
}

function JobService_printFromSettings() {
  var ss = Config_getSpreadsheet();
  try {
    var settings = JobService_getPrintSettings_(ss);
    var sizeId = JobService_envelopeSizeIdFromSelection_(settings['出力テンプレート']);
    if (!sizeId) throw new Error('印刷シートで出力テンプレートの封筒サイズを選択してください。');
    var targetSheetName = JobService_targetSheetFromSelection_(settings['印刷対象']);
    if (!targetSheetName) throw new Error('印刷シートで印刷対象のシートを選択してください。');
    var printContent = JobService_printContentForTargetSheet_(targetSheetName);
    var templateId = JobService_templateIdForSizeAndContent_(sizeId, printContent);
    if (!templateId) {
      throw new Error(JobService_envelopeSizeLabelFromId_(sizeId) + ' は ' + JobService_printContentLabelFromId_(printContent) + ' 印刷に未対応です。');
    }
    var job = JobService_createJob_(ss, targetSheetName, templateId, JobService_envelopeSizeLabelFromId_(sizeId));
    var result = JobService_runJobAtRow(job._row);
    JobService_writePrintResult_(ss, result.message, result.urls);
    return result;
  } catch (err) {
    JobService_writePrintResult_(ss, 'エラー: ' + err.message, []);
    throw err;
  }
}

function JobService_handlePrintSettingsEdit(e) {
  var range = e.range;
  if (range.getColumn() !== 2 || range.getNumRows() !== 1 || range.getNumColumns() !== 1) {
    return { updated: 0, message: '印刷シートの実行列以外の編集です。' };
  }
  var sheet = range.getSheet();
  var key = String(sheet.getRange(range.getRow(), 1).getValue() || '').trim();
  if (key !== '印刷する' || !SheetRepository_truthy(range.getValue())) {
    return { updated: 0, message: '印刷実行ではありません。' };
  }
  try {
    JobService_writePrintStatus_(sheet, 'PDF生成中...', '');
    var result = JobService_printFromSettings();
    range.setValue(false);
    return { updated: 1, message: result.message };
  } catch (err) {
    JobService_writePrintStatus_(sheet, 'エラー: ' + err.message, '');
    range.setValue(false);
    throw err;
  }
}

function JobService_getPrintSettings_(ss) {
  var sheet = ss.getSheetByName(ELS.SHEETS.PRINT_SETTINGS);
  var settings = {};
  if (!sheet) return settings;
  var values = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), Math.max(sheet.getLastColumn(), 2)).getValues();
  for (var i = 0; i < values.length; i += 1) {
    var key = String(values[i][0] || '').trim();
    if (key) settings[key] = values[i][1];
  }
  return settings;
}

function JobService_getPrintSetting_(ss, key) {
  var settings = JobService_getPrintSettings_(ss);
  return settings[key];
}

function JobService_templateIdFromSelection_(selection) {
  var value = String(selection || '').trim();
  if (!value) return '';
  return JobService_legacyTemplateIdFromSelection_(value)
    || JobService_templateIdForSizeAndContent_(JobService_envelopeSizeIdFromSelection_(value), 'ADDRESS');
}

function JobService_targetSheetFromSelection_(selection) {
  var value = String(selection || '').trim();
  if (!value) return '';
  for (var i = 0; i < ELS.PRINT_TARGET_CHOICES.length; i += 1) {
    if (value === ELS.PRINT_TARGET_CHOICES[i][0] || value === ELS.PRINT_TARGET_CHOICES[i][1]) {
      return ELS.PRINT_TARGET_CHOICES[i][1];
    }
  }
  var legacyMap = {
    '個人_様': ELS.SHEETS.PERSONAL,
    '法人_御中': ELS.SHEETS.ORG,
    '法人_様': ELS.SHEETS.ORG_PERSON,
    '差出人設定': ELS.SHEETS.SENDER,
    '差出人法人': ELS.SHEETS.SENDER_ORG,
    '個人宛先（個人_様）': ELS.SHEETS.PERSONAL,
    '個人宛名（個人_様）': ELS.SHEETS.PERSONAL,
    '法人宛先（法人_御中）': ELS.SHEETS.ORG,
    '法人宛名（法人_御中）': ELS.SHEETS.ORG,
    '法人担当者宛先（法人_様）': ELS.SHEETS.ORG_PERSON,
    '法人担当者宛名（法人_様）': ELS.SHEETS.ORG_PERSON,
    '差出人（差出人設定）': ELS.SHEETS.SENDER,
    '個人差出人（差出人設定）': ELS.SHEETS.SENDER,
    '法人差出人（差出人法人）': ELS.SHEETS.SENDER_ORG
  };
  if (legacyMap[value]) return legacyMap[value];
  return '';
}

function JobService_printTargetLabelFromSheet_(sheetName) {
  var value = String(sheetName || '').trim();
  for (var i = 0; i < ELS.PRINT_TARGET_CHOICES.length; i += 1) {
    if (value === ELS.PRINT_TARGET_CHOICES[i][1]) return ELS.PRINT_TARGET_CHOICES[i][0];
  }
  return '';
}

function JobService_templateLabelFromId_(templateId) {
  return JobService_envelopeSizeLabelFromSelection_(templateId);
}

function JobService_envelopeSizeIdFromSelection_(selection) {
  var value = String(selection || '').trim();
  if (!value) return '';
  for (var i = 0; i < ELS.ENVELOPE_SIZE_CHOICES.length; i += 1) {
    if (value === ELS.ENVELOPE_SIZE_CHOICES[i][0] || value === ELS.ENVELOPE_SIZE_CHOICES[i][1]) {
      return ELS.ENVELOPE_SIZE_CHOICES[i][1];
    }
  }
  var legacyTemplateId = JobService_legacyTemplateIdFromSelection_(value);
  if (legacyTemplateId === 'FRONT_NAGA3' || legacyTemplateId === 'BACK_NAGA3') return 'NAGA3';
  if (legacyTemplateId === 'FRONT_YONAGA3') return 'YONAGA3';
  if (legacyTemplateId === 'FRONT_KAKU2' || legacyTemplateId === 'BACK_KAKU2') return 'KAKU2';
  return '';
}

function JobService_envelopeSizeLabelFromSelection_(selection) {
  return JobService_envelopeSizeLabelFromId_(JobService_envelopeSizeIdFromSelection_(selection));
}

function JobService_envelopeSizeLabelFromId_(sizeId) {
  var value = String(sizeId || '').trim();
  for (var i = 0; i < ELS.ENVELOPE_SIZE_CHOICES.length; i += 1) {
    if (value === ELS.ENVELOPE_SIZE_CHOICES[i][1]) return ELS.ENVELOPE_SIZE_CHOICES[i][0];
  }
  return '';
}

function JobService_printContentLabelFromId_(contentId) {
  var value = String(contentId || '').trim();
  if (value === 'ADDRESS') return '宛名';
  if (value === 'SENDER') return '差出人';
  return '';
}

function JobService_printContentForTargetSheet_(sheetName) {
  if (JobService_isSenderSheet_(sheetName)) return 'SENDER';
  if (sheetName === ELS.SHEETS.PERSONAL || sheetName === ELS.SHEETS.ORG || sheetName === ELS.SHEETS.ORG_PERSON) return 'ADDRESS';
  return '';
}

function JobService_validateTemplateForTarget_(template, sheetName) {
  var content = JobService_printContentForTargetSheet_(sheetName);
  if (content === 'ADDRESS' && template.side !== '表面') {
    throw new Error(sheetName + ' は宛名シートです。差出人用テンプレートでは印刷できません。');
  }
  if (content === 'SENDER' && template.side !== '裏面') {
    throw new Error(sheetName + ' は差出人シートです。宛名用テンプレートでは印刷できません。');
  }
}

function JobService_templateIdForSizeAndContent_(sizeId, contentId) {
  var key = String(sizeId || '').trim() + ':' + String(contentId || '').trim();
  var map = {
    'NAGA3:ADDRESS': 'FRONT_NAGA3',
    'NAGA3:SENDER': 'BACK_NAGA3',
    'YONAGA3:ADDRESS': 'FRONT_YONAGA3',
    'YONAGA3:SENDER': 'BACK_YONAGA3',
    'KAKU2:ADDRESS': 'FRONT_KAKU2',
    'KAKU2:SENDER': 'BACK_KAKU2'
  };
  return map[key] || '';
}

function JobService_legacyTemplateIdFromSelection_(selection) {
  var value = String(selection || '').trim();
  var map = {
    'FRONT_NAGA3': 'FRONT_NAGA3',
    'BACK_NAGA3': 'BACK_NAGA3',
    'FRONT_YONAGA3': 'FRONT_YONAGA3',
    'BACK_YONAGA3': 'BACK_YONAGA3',
    'FRONT_KAKU2': 'FRONT_KAKU2',
    'BACK_KAKU2': 'BACK_KAKU2',
    '長形3号 表面（宛名）': 'FRONT_NAGA3',
    '長形3号 裏面（差出人）': 'BACK_NAGA3',
    '洋形長3号 表面（宛名）': 'FRONT_YONAGA3',
    '洋形長3号 裏面（差出人）': 'BACK_YONAGA3',
    '角形2号 表面（宛名）': 'FRONT_KAKU2',
    '角形2号 裏面（差出人）': 'BACK_KAKU2'
  };
  return map[value] || '';
}

function JobService_writePrintResult_(ss, message, urls) {
  var sheet = ss.getSheetByName(ELS.SHEETS.PRINT_SETTINGS);
  if (!sheet) return;
  JobService_writePrintStatus_(sheet, message, urls.join('\n'));
}

function JobService_writePrintStatus_(sheet, status, urlText) {
  var map = JobService_printSettingsRowMap_(sheet);
  if (map['ステータス']) sheet.getRange(map['ステータス'], 2).setValue(status);
  if (map['PDF_URL'] && urlText !== undefined) sheet.getRange(map['PDF_URL'], 2).setValue(urlText);
}

function JobService_printSettingsRowMap_(sheet) {
  var values = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), 1).getValues();
  var map = {};
  for (var i = 0; i < values.length; i += 1) {
    var key = String(values[i][0] || '').trim();
    if (key) map[key] = i + 2;
  }
  return map;
}

function JobService_runJobAtRow(rowNumber) {
  var ss = Config_getSpreadsheet();
  var sheet = ss.getSheetByName(ELS.SHEETS.LOG);
  var rows = SheetRepository_readObjects(sheet);
  var job = null;
  for (var i = 0; i < rows.length; i += 1) {
    if (rows[i]._row === rowNumber && rows[i]['jobId']) {
      job = rows[i];
      break;
    }
  }
  if (!job) throw new Error('ジョブが見つかりません: row ' + rowNumber);

  SheetRepository_setRowObject(sheet, rowNumber, { 'ステータス': ELS.JOB_STATUS.RUNNING, 'メモ': '' });
  try {
    var template = LabelTemplateRepository_getTemplate(job['templateId']);
    var recipients = JobService_recipientsForJob_(job, template);
    if (!recipients.length) throw new Error('チェック済みの印刷行がありません。');

    var chunks = HtmlPdfExportService_chunkRecipients_(recipients);
    var urls = [];
    for (var p = 0; p < chunks.length; p += 1) {
      var fileName = JobService_buildFileName_(job, template, chunks[p].length, p + 1, chunks.length);
      var blob = HtmlPdfExportService_exportLabelsToPdf(template, chunks[p], fileName);
      var file = DriveOutputService_savePdf(blob, fileName);
      urls.push(file.getUrl());
      Utilities.sleep(300);
    }

    SheetRepository_setRowObject(sheet, rowNumber, {
      'ステータス': ELS.JOB_STATUS.DONE,
      PDF_URL: urls.join('\n'),
      '実行日時': new Date(),
      'メモ': recipients.length + '件を ' + urls.length + ' PDF に出力しました。'
    });
    return { ok: true, urls: urls, message: recipients.length + '件をPDF出力しました。' };
  } catch (err) {
    SheetRepository_setRowObject(sheet, rowNumber, {
      'ステータス': ELS.JOB_STATUS.ERROR,
      '実行日時': new Date(),
      'メモ': err.message
    });
    LoggerService_log('JobService_runJobAtRow', 'ERROR', err.stack || err.message);
    throw err;
  }
}

function JobService_recipientsForJob_(job, template) {
  var target = String(job['対象'] || '');
  if (JobService_isSenderSheet_(target)) {
    return RecipientRepository_getOutputRecipients(target);
  }
  return RecipientRepository_getOutputRecipients(target);
}

function JobService_targetTypeForSheet_(sheetName) {
  if (sheetName === ELS.SHEETS.PERSONAL) return '個人';
  if (sheetName === ELS.SHEETS.ORG) return '法人';
  if (sheetName === ELS.SHEETS.ORG_PERSON) return '法人担当者';
  if (sheetName === ELS.SHEETS.SENDER) return '個人差出人';
  if (sheetName === ELS.SHEETS.SENDER_ORG) return '法人差出人';
  return '';
}

function JobService_isSenderSheet_(sheetName) {
  return sheetName === ELS.SHEETS.SENDER || sheetName === ELS.SHEETS.SENDER_ORG;
}

function JobService_newJobId_() {
  var now = new Date();
  return 'JOB-' + Utilities.formatDate(now, 'Asia/Tokyo', 'yyyyMMdd-HHmmss');
}

function JobService_buildFileName_(job, template, count, page, totalPages) {
  var now = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMdd_HHmmss');
  var side = template.side || '表面';
  var target = String(job['宛先種別'] || '宛先');
  var suffix = totalPages > 1 ? '_p' + page + 'of' + totalPages : '';
  return side + '_' + target + '_' + template.envelopeName + '_' + count + '件_' + now + suffix + '.pdf';
}

// ===== LoggerService.gs =====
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

// ===== TestRunner.gs =====
function TestRunner_run() {
  var assertions = [];
  TestRunner_assertEquals_(assertions, AddressNormalizer_normalizeZipCode_('1000004'), '100-0004', 'zip format');
  TestRunner_assertEquals_(assertions, AddressNormalizer_buildPersonalDisplayName_('架空 名前'), '架空 名前 様', 'personal suffix');
  TestRunner_assertEquals_(assertions, AddressNormalizer_buildOrgDisplayName_('株式会社架空サンプル', '総務部'), '株式会社架空サンプル 総務部 御中', 'org suffix');
  TestRunner_assertEquals_(assertions, AddressNormalizer_buildOrgPersonCompanyLine_('株式会社架空サンプル', '営業部'), '株式会社架空サンプル 営業部', 'org person company line');
  TestRunner_assertEquals_(assertions, AddressNormalizer_toAddressText(' 1-2-3 A '), '1-2-3 A', 'address text');
  TestRunner_assertEquals_(assertions, AddressNormalizer_toVerticalText('1-2-3 A'), '一｜二｜三Ａ', 'vertical address notation');
  TestRunner_assertEquals_(assertions, AddressNormalizer_toVerticalText('サンプルハイツ'), 'サンプルハイツ', 'vertical long vowel notation');
  TestRunner_assertEquals_(assertions, ELS.SHEETS.PERSONAL, '個人_宛名_様_表面', 'personal sheet name');
  TestRunner_assertEquals_(assertions, ELS.SHEETS.SENDER, '個人_差出人_裏面', 'personal sender sheet name');
  TestRunner_assertContains_(
    assertions,
    HtmlPdfExportService_verticalRecipientText_('部長', '架空 担当 様', { titleFontSizePt: 10, nameFontSizePt: 12, lineHeight: 1 }),
    '> </span><span class="front-recipient-name"',
    'vertical recipient title/name space'
  );
  TestRunner_assertContains_(
    assertions,
    HtmlPdfExportService_horizontalRecipientInlineText_('部長', '架空 担当 様', { titleFontSizePt: 10, nameFontSizePt: 12, lineHeight: 1 }),
    '> </span><span class="h-name-person"',
    'horizontal recipient title/name space'
  );
  TestRunner_assertContains_(
    assertions,
    HtmlPdfExportService_verticalSenderNameText_('部長', '架空 担当', { templateId: 'BACK_NAGA3', side: '裏面', envelopeSize: '120x235mm' }, HtmlPdfExportService_envelopeMetrics_({ templateId: 'BACK_NAGA3', side: '裏面', envelopeSize: '120x235mm' })),
    '> </span><span style="font-size:',
    'vertical sender title/name space'
  );
  TestRunner_assertContains_(
    assertions,
    HtmlPdfExportService_horizontalSenderNameText_('部長', '架空 担当', { templateId: 'BACK_YONAGA3', side: '裏面', envelopeSize: '235x120mm' }, HtmlPdfExportService_envelopeMetrics_({ templateId: 'BACK_YONAGA3', side: '裏面', envelopeSize: '235x120mm' })),
    '> </span><span style="font-size:',
    'horizontal sender title/name space'
  );
  var orgSenderWithoutPerson = AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '総務部',
    '担当者名': '',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-1-1',
    '建物名等': 'サンプルビル'
  });
  TestRunner_assertEquals_(assertions, orgSenderWithoutPerson.displayName, '株式会社架空サンプル 総務部', 'org sender without person display name');
  TestRunner_assertEquals_(assertions, orgSenderWithoutPerson.addressLine3, '', 'org sender without person avoids duplicated org line');
  TestRunner_assertEquals_(
    assertions,
    TestRunner_settingKeys_().join(','),
    'rootFolderId,outputRootFolderId,useCache,defaultFont,pdfPaperSize,debugMode',
    'minimal folder settings'
  );
  return {
    ok: assertions.length === 0,
    failures: assertions
  };
}

function TestRunner_assertEquals_(assertions, actual, expected, label) {
  if (actual !== expected) {
    assertions.push(label + ': expected ' + expected + ', got ' + actual);
  }
}

function TestRunner_assertContains_(assertions, actual, expectedPart, label) {
  if (String(actual).indexOf(expectedPart) < 0) {
    assertions.push(label + ': expected to contain ' + expectedPart + ', got ' + actual);
  }
}

function TestRunner_settingKeys_() {
  var keys = [];
  for (var i = 0; i < ELS.DEFAULT_SETTINGS.length; i += 1) {
    keys.push(ELS.DEFAULT_SETTINGS[i][0]);
  }
  return keys;
}
