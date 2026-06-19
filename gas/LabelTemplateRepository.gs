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
