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
