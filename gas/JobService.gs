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
