const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGasModules } = require('./loadGas');

const gas = loadGasModules([
  'gas/Constants.gs',
  'gas/SheetRepository.gs',
  'gas/Config.gs',
  'gas/Setup.gs',
  'gas/AddressApiClient.gs',
  'gas/EditTrigger.gs',
  'gas/AddressNormalizer.gs',
  'gas/PostalCodeClient.gs',
  'gas/DriveOutputService.gs',
  'gas/RecipientRepository.gs',
  'gas/HtmlPdfExportService.gs',
  'gas/LabelTemplateRepository.gs',
  'gas/JobService.gs'
]);

test('normalizes zip code', () => {
  assert.equal(gas.AddressNormalizer_normalizeZipCode_('1000004'), '100-0004');
  assert.equal(gas.AddressNormalizer_normalizeZipCode_('100-0004'), '100-0004');
});

test('builds fixed honorific names', () => {
  assert.equal(gas.AddressNormalizer_buildPersonalDisplayName_('架空 名前'), '架空 名前 様');
  assert.equal(gas.AddressNormalizer_buildOrgDisplayName_('株式会社架空サンプル', '総務部'), '株式会社架空サンプル 総務部 御中');
  assert.equal(gas.AddressNormalizer_buildOrgDisplayName_('株式会社架空サンプル', ''), '株式会社架空サンプル 御中');
  assert.equal(gas.AddressNormalizer_buildOrgPersonCompanyLine_('株式会社架空サンプル', '営業部'), '株式会社架空サンプル 営業部');
});

test('normalizes address text only when rendering requires it', () => {
  assert.equal(gas.AddressNormalizer_toAddressText(' 1-2-3 A '), '1-2-3 A');
  assert.equal(gas.AddressNormalizer_toVerticalText('1-2-3 A'), '一｜二｜三Ａ');
  assert.equal(gas.AddressNormalizer_toVerticalText('１２ー３－４'), '一二｜三｜四');
  assert.equal(gas.AddressNormalizer_toVerticalText('サンプルハイツ'), 'サンプルハイツ');
  assert.equal(gas.AddressNormalizer_toVerticalText('10-08'), '一〇｜〇八');
});

test('keeps sender address up to block on first printed line', () => {
  const fields = gas.AddressNormalizer_buildSenderPrintFields({
    '氏名': '架空 差出',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名・部屋番号': 'サンプルハイツ'
  });
  assert.equal(fields.displayName, '架空 差出');
  assert.equal(fields.addressLine1, '東京都千代田区大手町1-2-3');
  assert.equal(fields.addressLine2, 'サンプルハイツ');
  assert.equal(fields.addressLine3, '');
});

test('builds corporate person sender with same identity fields as 法人_宛名_様_表面', () => {
  assert.equal(gas.ELS.HEADERS.SENDER_ORG.length, gas.ELS.HEADERS.ORG_PERSON.length);
  const fields = gas.AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '総務部',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-1-1',
    '建物名等': 'サンプルビル'
  });
  assert.equal(fields.displayName, '架空 担当');
  assert.equal(fields.recipientTitle, '部長');
  assert.equal(fields.addressLine1, '東京都千代田区大手町1-1-1');
  assert.equal(fields.addressLine2, 'サンプルビル');
  assert.equal(fields.addressLine3, '株式会社架空サンプル');
  assert.equal(fields.addressLine4, '総務部');
  assert.doesNotMatch(fields.displayName, /御中|様|株式会社|総務部|部長/);
});

test('uses organization and department as sender name when corporate sender has no person', () => {
  const fields = gas.AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '総務部',
    '役職名': '',
    '担当者名': '',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-1-1',
    '建物名等': 'サンプルビル'
  });
  assert.equal(fields.displayName, '株式会社架空サンプル 総務部');
  assert.equal(fields.recipientTitle, '');
  assert.equal(fields.addressLine1, '東京都千代田区大手町1-1-1');
  assert.equal(fields.addressLine2, 'サンプルビル');
  assert.equal(fields.addressLine3, '');
  assert.equal(fields.addressLine4, '');
});

test('keeps recipient address up to block on first printed line', () => {
  const fields = gas.AddressNormalizer_buildPersonalPrintFields({
    '氏名': '架空 名前',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名・部屋番号': 'サンプルハイツ'
  });
  assert.equal(fields.addressLine1, '東京都千代田区大手町1-2-3');
  assert.equal(fields.addressLine2, 'サンプルハイツ');
  assert.equal(fields.addressLine3, '');
});

test('builds company person recipient with title and personal honorific', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '営業部',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': 'サンプルビル'
  });
  assert.equal(fields.zip, '100-0004');
  assert.equal(fields.addressLine1, '東京都千代田区大手町1-2-3');
  assert.equal(fields.addressLine2, 'サンプルビル');
  assert.equal(fields.addressLine3, '株式会社架空サンプル');
  assert.equal(fields.addressLine4, '営業部');
  assert.equal(fields.recipientTitle, '部長');
  assert.equal(fields.displayName, '架空 担当 様');
});

test('normalizes postal code search values', () => {
  assert.equal(gas.AddressNormalizer_normalizePostalCodeSearch('100-0004'), '1000004');
  assert.equal(gas.AddressNormalizer_normalizePostalCodeSearch('１０００００４'), '1000004');
  assert.equal(gas.AddressNormalizer_getPostalCode({ '郵便番号': '1000004' }), '1000004');
});

test('migrates only valid postal codes from old address code columns', () => {
  assert.equal(gas.Setup_postalCodeFromRow_({ '郵便番号': 'LG44D8X' }), '');
  assert.equal(gas.Setup_postalCodeFromRow_({ '郵便番号': 'LG44D8X', '住所コード': '100-0004' }), '1000004');
  assert.equal(gas.Setup_postalCodeFromRow_({ '入力コード': '１０００００４' }), '1000004');
  assert.equal(gas.Setup_cleanDeprecatedApiNote_('日本郵便 API のスクリプトプロパティを設定してください。'), '');
  assert.equal(gas.Setup_cleanDeprecatedApiNote_('通常'), '通常');
});

test('provides multiple sample rows with long short and optional-field cases', () => {
  const groups = [
    [gas.ELS.HEADERS.SENDER, gas.Setup_senderSampleRows_()],
    [gas.ELS.HEADERS.SENDER_ORG, gas.Setup_senderOrgSampleRows_()],
    [gas.ELS.HEADERS.PERSONAL, gas.Setup_personalSampleRows_()],
    [gas.ELS.HEADERS.ORG, gas.Setup_orgSampleRows_()],
    [gas.ELS.HEADERS.ORG_PERSON, gas.Setup_orgPersonSampleRows_()]
  ];
  for (const [headers, rows] of groups) {
    assert.ok(rows.length >= 4);
    for (const row of rows) assert.equal(row.length, headers.length);
  }

  const senderOrgHeaders = gas.ELS.HEADERS.SENDER_ORG;
  const senderOrgRows = gas.Setup_senderOrgSampleRows_();
  const roleIndex = senderOrgHeaders.indexOf('役職名');
  const buildingIndex = senderOrgHeaders.indexOf('建物名等');
  const orgNameIndex = senderOrgHeaders.indexOf('法人名・団体名');
  const personIndex = senderOrgHeaders.indexOf('担当者名');
  assert.ok(senderOrgRows.some((row) => row[roleIndex] === ''));
  assert.ok(senderOrgRows.some((row) => row[buildingIndex] === ''));
  assert.ok(senderOrgRows.some((row) => String(row[orgNameIndex]).length > 25));
  assert.ok(senderOrgRows.some((row) => row[personIndex] === ''));

  const personalRows = gas.Setup_personalSampleRows_();
  const personalBuildingIndex = gas.ELS.HEADERS.PERSONAL.indexOf('建物名・部屋番号');
  assert.ok(personalRows.some((row) => row[personalBuildingIndex] === ''));
  assert.ok(personalRows.some((row) => String(row[personalBuildingIndex]).length > 10));
});

test('keeps only root and PDF folder settings', () => {
  const settingKeys = gas.ELS.DEFAULT_SETTINGS.map((row) => row[0]);
  assert.equal(JSON.stringify(settingKeys.filter((key) => /FolderId$/.test(key))), JSON.stringify(['rootFolderId', 'outputRootFolderId']));
  assert.ok(!settingKeys.includes('masterFolderId'));
  assert.ok(!settingKeys.includes('archiveFolderId'));
  assert.ok(!settingKeys.includes('backupFolderId'));
  assert.ok(!settingKeys.includes('devFolderId'));
  assert.ok(!settingKeys.includes('latestFolderId'));
  assert.ok(!settingKeys.includes('latestCopy'));
});

test('uses simple print sheet and consolidates advanced settings', () => {
  assert.equal(gas.ELS.SHEETS.PRINT_SETTINGS, '印刷');
  assert.equal(gas.ELS.SHEETS.LOG, 'ログ');
  assert.equal(Object.hasOwn(gas.ELS.SHEETS, 'TEMPLATE'), false);
  assert.equal(gas.ELS.MANAGED_SHEET_NAMES.includes('印刷設定'), false);
  assert.equal(gas.ELS.MANAGED_SHEET_NAMES.includes('テンプレート設定'), false);
  assert.equal(gas.ELS.MANAGED_SHEET_NAMES.includes('ラベル配置設定'), false);
  assert.equal(gas.ELS.MANAGED_SHEET_NAMES.includes('住所補完ログ'), false);
  assert.equal(gas.ELS.MANAGED_SHEET_NAMES.includes('出力ジョブ'), false);
  assert.equal(JSON.stringify(gas.ELS.HEADERS.SETTINGS), JSON.stringify(['区分', 'key', 'value', '説明', '封筒', '用途', '封筒サイズ']));
  assert.equal(JSON.stringify(gas.ELS.SHEET_ORDER), JSON.stringify([
    '印刷',
    '個人_宛名_様_表面',
    '法人_宛名_様_表面',
    '法人_宛名_御中_表面',
    '個人_差出人_裏面',
    '法人_差出人_裏面',
    '設定',
    'ログ'
  ]));
  assert.equal(JSON.stringify(gas.ELS.HEADERS.LOG), JSON.stringify(['ログ種別', '実行日時', '対象シート', '行番号', '郵便番号', '結果', '候補数', 'メッセージ', 'jobId', '対象', '宛先種別', 'templateId', 'テンプレート選択', 'ステータス', 'PDF_URL', '作成日時', 'メモ']));
});

test('migrates legacy Drive folders into root and PDF only', () => {
  function iterator(items) {
    let index = 0;
    return {
      hasNext() {
        return index < items.length;
      },
      next() {
        return items[index++];
      }
    };
  }

  function file(name) {
    return {
      name,
      movedTo: null,
      moveTo(destination) {
        this.movedTo = destination;
        destination.files.push(this);
      }
    };
  }

  function folder(name) {
    return {
      name,
      files: [],
      folders: [],
      trashed: false,
      getId() {
        return name + '-id';
      },
      getFiles() {
        return iterator(this.files.filter((item) => !item.trashed));
      },
      getFolders() {
        return iterator(this.folders.filter((item) => !item.trashed));
      },
      getFoldersByName(childName) {
        return iterator(this.folders.filter((item) => !item.trashed && item.name === childName));
      },
      createFolder(childName) {
        const child = folder(childName);
        this.folders.push(child);
        return child;
      },
      createFile(blob) {
        const created = file(blob && blob.name ? blob.name : 'created.pdf');
        this.files.push(created);
        return created;
      },
      setTrashed(value) {
        this.trashed = value;
      }
    };
  }

  const root = folder('宛名自動作成');
  const master = folder('00_Master');
  const legacyOutput = folder('01_Output_PDF');
  const month = folder('2026-06');
  const archive = folder('02_Archive');
  const backup = folder('03_Backup');
  const dev = folder('99_Dev');
  const spreadsheet = file('封筒ラベル管理_本番');
  const pdf = file('sample.pdf');
  master.files.push(spreadsheet);
  month.files.push(pdf);
  legacyOutput.folders.push(month);
  root.folders.push(master, legacyOutput, archive, backup, dev);

  gas.DriveApp = {
    getFoldersByName(name) {
      return iterator(name === '宛名自動作成' ? [root] : []);
    },
    createFolder(name) {
      assert.fail('root folder should already exist: ' + name);
    }
  };

  const folders = gas.DriveOutputService_ensureFolderStructure();

  assert.deepEqual(Object.keys(folders).sort(), ['output', 'root']);
  assert.equal(folders.root, root);
  assert.equal(folders.output.name, 'PDF');
  assert.equal(spreadsheet.movedTo, root);
  assert.equal(pdf.movedTo, folders.output);
  assert.equal(master.trashed, true);
  assert.equal(legacyOutput.trashed, true);
  assert.equal(archive.trashed, true);
  assert.equal(backup.trashed, true);
  assert.equal(dev.trashed, true);
});

test('maps print target sheet and size to internal template ids', () => {
  assert.equal(gas.ELS.SHEETS.PERSONAL, '個人_宛名_様_表面');
  assert.equal(gas.ELS.SHEETS.ORG, '法人_宛名_御中_表面');
  assert.equal(gas.ELS.SHEETS.ORG_PERSON, '法人_宛名_様_表面');
  assert.equal(gas.ELS.SHEETS.SENDER, '個人_差出人_裏面');
  assert.equal(gas.ELS.SHEETS.SENDER_ORG, '法人_差出人_裏面');
  assert.equal(gas.JobService_envelopeSizeIdFromSelection_('長形3号'), 'NAGA3');
  assert.equal(gas.JobService_envelopeSizeLabelFromSelection_('BACK_NAGA3'), '長形3号');
  assert.equal(gas.JobService_printContentForTargetSheet_(gas.ELS.SHEETS.PERSONAL), 'ADDRESS');
  assert.equal(gas.JobService_printContentForTargetSheet_(gas.ELS.SHEETS.ORG_PERSON), 'ADDRESS');
  assert.equal(gas.JobService_printContentForTargetSheet_(gas.ELS.SHEETS.SENDER), 'SENDER');
  assert.equal(gas.JobService_printContentForTargetSheet_(gas.ELS.SHEETS.SENDER_ORG), 'SENDER');
  assert.equal(gas.JobService_templateIdForSizeAndContent_('NAGA3', 'ADDRESS'), 'FRONT_NAGA3');
  assert.equal(gas.JobService_templateIdForSizeAndContent_('NAGA3', 'SENDER'), 'BACK_NAGA3');
  assert.equal(gas.JobService_templateIdForSizeAndContent_('YONAGA3', 'SENDER'), 'BACK_YONAGA3');
  assert.equal(gas.JobService_templateLabelFromId_('FRONT_KAKU2'), '角形2号');
  assert.equal(gas.JobService_targetSheetFromSelection_('個人宛名（個人_宛名_様_表面）'), gas.ELS.SHEETS.PERSONAL);
  assert.equal(gas.JobService_targetSheetFromSelection_('個人宛名（個人_様）'), gas.ELS.SHEETS.PERSONAL);
  assert.equal(gas.JobService_targetSheetFromSelection_('個人宛先（個人_様）'), gas.ELS.SHEETS.PERSONAL);
  assert.equal(gas.JobService_targetSheetFromSelection_('法人担当者宛名（法人_宛名_様_表面）'), gas.ELS.SHEETS.ORG_PERSON);
  assert.equal(gas.JobService_targetSheetFromSelection_('法人担当者宛名（法人_様）'), gas.ELS.SHEETS.ORG_PERSON);
  assert.equal(gas.JobService_targetSheetFromSelection_('個人差出人（個人_差出人_裏面）'), gas.ELS.SHEETS.SENDER);
  assert.equal(gas.JobService_targetSheetFromSelection_('個人差出人（差出人設定）'), gas.ELS.SHEETS.SENDER);
  assert.equal(gas.JobService_targetSheetFromSelection_('法人差出人（法人_差出人_裏面）'), gas.ELS.SHEETS.SENDER_ORG);
  assert.equal(gas.JobService_targetSheetFromSelection_('法人差出人（差出人法人）'), gas.ELS.SHEETS.SENDER_ORG);
  assert.equal(gas.JobService_targetSheetFromSelection_('差出人（差出人設定）'), gas.ELS.SHEETS.SENDER);
  assert.equal(gas.JobService_printTargetLabelFromSheet_(gas.ELS.SHEETS.PERSONAL), '個人宛名（個人_宛名_様_表面）');
  assert.equal(gas.JobService_printTargetLabelFromSheet_(gas.ELS.SHEETS.ORG_PERSON), '法人担当者宛名（法人_宛名_様_表面）');
  assert.equal(gas.JobService_printTargetLabelFromSheet_(gas.ELS.SHEETS.SENDER), '個人差出人（個人_差出人_裏面）');
  assert.equal(gas.JobService_printTargetLabelFromSheet_(gas.ELS.SHEETS.SENDER_ORG), '法人差出人（法人_差出人_裏面）');
  assert.equal(gas.JobService_templateIdFromSelection_('不明なテンプレート'), '');
  assert.throws(
    () => gas.JobService_validateTemplateForTarget_({ side: '裏面' }, gas.ELS.SHEETS.PERSONAL),
    /宛名シート/
  );
  assert.throws(
    () => gas.JobService_validateTemplateForTarget_({ side: '表面' }, gas.ELS.SHEETS.SENDER),
    /差出人シート/
  );
  assert.throws(
    () => gas.JobService_validateTemplateForTarget_({ side: '表面' }, gas.ELS.SHEETS.SENDER_ORG),
    /差出人シート/
  );
});

test('keeps print output fixed to checked rows', () => {
  assert.equal(Object.hasOwn(gas.ELS, 'PRINT_OUTPUT_CHOICES'), false);
  assert.equal(gas.ELS.HEADERS.JOBS.includes('出力対象'), false);
  assert.equal(gas.ELS.DEFAULT_SETTINGS.some((row) => row[0] === 'senderProfileId'), false);
});

function makeReadSheet(name, headers, rowObjects) {
  const values = rowObjects.map((row) => headers.map((header) => (
    Object.hasOwn(row, header) ? row[header] : ''
  )));
  return {
    getName() {
      return name;
    },
    getLastColumn() {
      return headers.length;
    },
    getLastRow() {
      return values.length + 1;
    },
    getRange(row, col, numRows, numCols) {
      assert.equal(col, 1);
      if (row === 1) {
        assert.equal(numRows, 1);
        return {
          getValues() {
            return [headers.slice(0, numCols)];
          }
        };
      }
      return {
        getValues() {
          return values.slice(row - 2, row - 2 + numRows).map((line) => line.slice(0, numCols));
        }
      };
    }
  };
}

test('normalizes legacy address and job logs into one log sheet', () => {
  const addressLog = makeReadSheet('住所補完ログ', gas.ELS.HEADERS.ADDRESS_LOG, [
    { '実行日時': '2026-06-09 10:00', '対象シート': gas.ELS.SHEETS.PERSONAL, '行番号': 2, '郵便番号': '100-0004', '結果': 'OK', '候補数': 1, 'メッセージ': '住所を補完しました。' }
  ]);
  const jobLog = makeReadSheet('出力ジョブ', gas.ELS.HEADERS.JOBS, [
    { jobId: 'JOB-1', '対象': gas.ELS.SHEETS.PERSONAL, '宛先種別': '個人', templateId: 'FRONT_NAGA3', 'テンプレート選択': '長形3号', 'ステータス': gas.ELS.JOB_STATUS.DONE, PDF_URL: 'https://example.com/pdf', '作成日時': '2026-06-09 10:01', '実行日時': '2026-06-09 10:02', 'メモ': '1件をPDF出力しました。' }
  ]);
  const rows = gas.Setup_collectLogRows_({
    getSheetByName(name) {
      if (name === '住所補完ログ') return addressLog;
      if (name === '出力ジョブ') return jobLog;
      return null;
    }
  });
  assert.equal(rows.length, 2);
  assert.equal(rows[0]['ログ種別'], '住所補完');
  assert.equal(rows[0]['対象シート'], gas.ELS.SHEETS.PERSONAL);
  assert.equal(rows[1]['ログ種別'], '印刷ジョブ');
  assert.equal(rows[1]['jobId'], 'JOB-1');
  const values = gas.Setup_logRowsToValues_(rows);
  assert.equal(values[0][gas.ELS.HEADERS.LOG.indexOf('ログ種別')], '住所補完');
  assert.equal(values[1][gas.ELS.HEADERS.LOG.indexOf('jobId')], 'JOB-1');
});

test('settings reader ignores template rows in unified settings sheet', () => {
  const settingsSheet = makeReadSheet(gas.ELS.SHEETS.SETTINGS, gas.ELS.HEADERS.SETTINGS, [
    { '区分': '基本', key: 'defaultFont', value: 'Custom Serif', '説明': 'font' },
    { '区分': 'テンプレート設定', key: 'FRONT_NAGA3', '説明': 'template', '封筒': '長形3号', '用途': '表面', '封筒サイズ': '120x235mm' }
  ]);
  const originalSpreadsheet = gas.Config_getSpreadsheet;
  gas.Config_getSpreadsheet = () => ({
    getSheetByName(name) {
      return name === gas.ELS.SHEETS.SETTINGS ? settingsSheet : null;
    }
  });
  try {
    const settings = gas.Config_getSettings();
    assert.equal(settings.defaultFont, 'Custom Serif');
    assert.equal(Object.hasOwn(settings, 'FRONT_NAGA3'), false);
  } finally {
    gas.Config_getSpreadsheet = originalSpreadsheet;
  }
});

test('reads label templates from unified settings sheet', () => {
  const settingsSheet = makeReadSheet(gas.ELS.SHEETS.SETTINGS, gas.ELS.HEADERS.SETTINGS, [
    { '区分': '基本', key: 'defaultFont', value: 'Custom Serif', '説明': 'font' },
    { '区分': 'テンプレート設定', key: 'FRONT_NAGA3', '説明': '設定シート内テンプレート', '封筒': '長形3号カスタム', '用途': '表面', '封筒サイズ': '120x235mm' },
    { '区分': 'テンプレート設定', key: 'BACK_NAGA3', '説明': '裏面テンプレート', '封筒': '長形3号', '用途': '裏面', '封筒サイズ': '120x235mm' }
  ]);
  const originalSpreadsheet = gas.Config_getSpreadsheet;
  gas.Config_getSpreadsheet = () => ({
    getSheetByName(name) {
      return name === gas.ELS.SHEETS.SETTINGS ? settingsSheet : null;
    }
  });
  try {
    const template = gas.LabelTemplateRepository_getTemplate('FRONT_NAGA3');
    assert.equal(JSON.stringify(template), JSON.stringify({
      templateId: 'FRONT_NAGA3',
      envelopeName: '長形3号カスタム',
      side: '表面',
      envelopeSize: '120x235mm',
      description: '設定シート内テンプレート'
    }));
    assert.equal(JSON.stringify(gas.LabelTemplateRepository_listTemplateIds()), JSON.stringify(['FRONT_NAGA3', 'BACK_NAGA3']));
  } finally {
    gas.Config_getSpreadsheet = originalSpreadsheet;
  }
});

test('returns only checked address rows', () => {
  const personalSheet = makeReadSheet(gas.ELS.SHEETS.PERSONAL, gas.ELS.HEADERS.PERSONAL, [
    { '出力': false, '氏名': '未チェック サンプル', '郵便番号': '1000004', '都道府県': '東京都', '市区町村': '千代田区', '町域': '大手町' },
    { '出力': true, '氏名': '架空 名前', '郵便番号': '1000004', '都道府県': '東京都', '市区町村': '千代田区', '町域': '大手町', '番地以降': '1-1-1' },
    { '出力': 'TRUE', '氏名': '架空 担当', '郵便番号': '1000005', '都道府県': '東京都', '市区町村': '千代田区', '町域': '丸の内' }
  ]);
  const originalSpreadsheet = gas.Config_getSpreadsheet;
  gas.Config_getSpreadsheet = () => ({
    getSheetByName(name) {
      return name === gas.ELS.SHEETS.PERSONAL ? personalSheet : null;
    }
  });
  try {
    const recipients = gas.RecipientRepository_getOutputRecipients(gas.ELS.SHEETS.PERSONAL);
    assert.equal(recipients.length, 2);
    assert.equal(JSON.stringify(recipients.map((row) => row.displayName)), JSON.stringify(['架空 名前 様', '架空 担当 様']));
  } finally {
    gas.Config_getSpreadsheet = originalSpreadsheet;
  }
});

test('returns every checked sender row instead of only the first sender', () => {
  const senderSheet = makeReadSheet(gas.ELS.SHEETS.SENDER, gas.ELS.HEADERS.SENDER, [
    { '使用': true, '氏名': '架空 差出', '郵便番号': '1000004', '都道府県': '大阪府', '市区町村': '大阪市', '町域': '北区', '番地以降': '1-1-1' },
    { '使用': true, '氏名': '架空 副担', '郵便番号': '1000004', '都道府県': '東京都', '市区町村': '千代田区', '町域': '大手町', '番地以降': '2-2-2' },
    { '使用': false, '氏名': '未使用 次郎', '郵便番号': '1000005', '都道府県': '東京都', '市区町村': '千代田区', '町域': '丸の内' }
  ]);
  const originalSpreadsheet = gas.Config_getSpreadsheet;
  gas.Config_getSpreadsheet = () => ({
    getSheetByName(name) {
      return name === gas.ELS.SHEETS.SENDER ? senderSheet : null;
    }
  });
  try {
    const recipients = gas.RecipientRepository_getOutputRecipients(gas.ELS.SHEETS.SENDER);
    assert.equal(recipients.length, 2);
    assert.equal(JSON.stringify(recipients.map((row) => row.displayName)), JSON.stringify(['架空 差出', '架空 副担']));
  } finally {
    gas.Config_getSpreadsheet = originalSpreadsheet;
  }
});

test('sender jobs keep every checked sender page', () => {
  const originalGetOutput = gas.RecipientRepository_getOutputRecipients;
  gas.RecipientRepository_getOutputRecipients = (target) => {
    assert.equal(target, gas.ELS.SHEETS.SENDER);
    return [{ displayName: '差出人1' }, { displayName: '差出人2' }];
  };
  try {
    const recipients = gas.JobService_recipientsForJob_({ '対象': gas.ELS.SHEETS.SENDER }, {});
    assert.equal(recipients.length, 2);
  } finally {
    gas.RecipientRepository_getOutputRecipients = originalGetOutput;
  }
});

test('normalizes postal address response', () => {
  const result = gas.AddressNormalizer_normalizeLookupResult('1000004', {
    count: 1,
    searchtype: 'zipcode',
    addresses: [{
      zip_code: '1000004',
      pref_name: '東京都',
      city_name: '千代田区',
      town_name: '大手町',
      block_name: null
    }]
  });
  assert.equal(result.ok, true);
  assert.equal(result.updates['郵便番号'], '100-0004');
  assert.equal(result.updates['都道府県'], '東京都');
  assert.equal(result.updates['市区町村'], '千代田区');
  assert.equal(result.updates['町域'], '大手町');
  assert.equal(result.updates['メモ'], '');
  assert.equal(Object.hasOwn(result.updates, '住所1'), false);
  assert.equal(Object.hasOwn(result.updates, '宛名表示'), false);
});

test('normalizes ZIPCODA response into address lookup shape', () => {
  const result = gas.PostalCodeClient_normalizeZipcodaResponse_({
    status: 200,
    length: 1,
    items: [{
      zipcode: '1000005',
      pref: '東京都',
      components: ['東京都', '千代田区', '丸の内']
    }]
  });

  assert.equal(JSON.stringify(result), JSON.stringify({
    count: 1,
    searchtype: 'zipcode',
    addresses: [{
      zip_code: '1000005',
      pref_name: '東京都',
      city_name: '千代田区',
      town_name: '丸の内',
      block_name: '',
      other_name: ''
    }]
  }));
});

test('normalizes static postal code response into address lookup shape', () => {
  const result = gas.PostalCodeClient_normalizeMizumotoResponse_({
    zip_code: '1000004',
    address: ['東京都', '千代田区', '大手町（次のビルを除く）']
  });

  assert.equal(JSON.stringify(result), JSON.stringify({
    count: 1,
    searchtype: 'zipcode',
    addresses: [{
      zip_code: '1000004',
      pref_name: '東京都',
      city_name: '千代田区',
      town_name: '大手町',
      block_name: '',
      other_name: ''
    }]
  }));
});

test('clears stale data validations before rewriting sheets', () => {
  const calls = [];
  const sheet = {
    maxRows: 10,
    maxColumns: 5,
    getMaxRows() {
      return this.maxRows;
    },
    getMaxColumns() {
      return this.maxColumns;
    },
    getRange(row, col, numRows, numCols) {
      return {
        clearDataValidations() {
          calls.push(['clearDataValidations', row, col, numRows, numCols]);
          return this;
        },
        setValues(values) {
          calls.push(['setValues', row, col, values]);
          return this;
        },
        setFontWeight() {
          return this;
        },
        setBackground() {
          return this;
        },
        setWrap() {
          return this;
        }
      };
    },
    clear() {
      calls.push(['clear']);
      return this;
    },
    insertColumnsAfter() {},
    deleteColumns(start, count) {
      calls.push(['deleteColumns', start, count]);
      this.maxColumns -= count;
    },
    setFrozenRows() {},
    autoResizeColumns() {}
  };

  gas.SheetRepository_clearAndWrite(sheet, ['A', 'B'], [[1, 2]]);

  const validationIndex = calls.findIndex((call) => call[0] === 'clearDataValidations');
  const clearIndex = calls.findIndex((call) => call[0] === 'clear');
  assert.deepEqual(calls[validationIndex], ['clearDataValidations', 1, 1, 10, 5]);
  assert.ok(validationIndex > -1);
  assert.ok(clearIndex > validationIndex);
});

test('ignores empty rows that only contain unchecked checkboxes', () => {
  const headers = ['出力', '氏名', 'メモ'];
  const values = [
    [false, '', ''],
    [false, '架空 名前', ''],
    ['', '', ''],
    [true, '', 'チェックのみ']
  ];
  const sheet = {
    getLastColumn() {
      return headers.length;
    },
    getLastRow() {
      return values.length + 1;
    },
    getRange(row, col, numRows, numCols) {
      assert.equal(col, 1);
      assert.equal(numCols, headers.length);
      if (row === 1) {
        return {
          getValues() {
            return [headers];
          }
        };
      }
      return {
        getValues() {
          return values.slice(row - 2, row - 2 + numRows);
        }
      };
    }
  };

  const rows = gas.SheetRepository_readObjects(sheet);
  assert.equal(rows.length, 2);
  assert.equal(rows[0]['氏名'], '架空 名前');
  assert.equal(rows[1]['メモ'], 'チェックのみ');
});

test('copies input column widths from personal sheet by matching headers', () => {
  function makeSheet(headers, widths) {
    return {
      applied: [],
      getLastColumn() {
        return headers.length;
      },
      getRange(row, col, numRows, numCols) {
        assert.equal(row, 1);
        assert.equal(col, 1);
        assert.equal(numRows, 1);
        assert.equal(numCols, headers.length);
        return {
          getValues() {
            return [headers];
          }
        };
      },
      getColumnWidth(col) {
        return widths[col - 1];
      },
      setColumnWidth(col, width) {
        this.applied.push([headers[col - 1], width]);
        widths[col - 1] = width;
      }
    };
  }

  const personal = makeSheet(
    ['出力', '氏名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名・部屋番号', 'ステータス', 'メモ'],
    [44, 90, 78, 54, 64, 58, 96, 82, 66, 120]
  );
  const org = makeSheet(
    ['出力', '法人名・団体名', '部署名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
    []
  );
  const orgPerson = makeSheet(
    ['出力', '法人名・団体名', '部署名', '役職名', '担当者名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
    []
  );
  const sender = makeSheet(
    ['使用', '氏名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名・部屋番号', '電話番号', '備考'],
    []
  );
  const senderOrg = makeSheet(
    ['使用', '法人名・団体名', '部署名', '役職名', '担当者名', '郵便番号', '都道府県', '市区町村', '町域', '番地以降', '建物名等', 'ステータス', 'メモ'],
    []
  );

  gas.Setup_applyPersonalColumnWidths_(personal);
  gas.Setup_copyInputColumnWidths_(personal, org);
  gas.Setup_copyInputColumnWidths_(personal, orgPerson);
  gas.Setup_copyInputColumnWidths_(personal, sender);
  gas.Setup_copyInputColumnWidths_(personal, senderOrg);

  assert.deepEqual(personal.applied, [
    ['出力', 50],
    ['氏名', 100],
    ['郵便番号', 100],
    ['都道府県', 100],
    ['市区町村', 100],
    ['町域', 100],
    ['番地以降', 150],
    ['建物名・部屋番号', 200],
    ['ステータス', 100],
    ['メモ', 200]
  ]);
  assert.deepEqual(org.applied, [
    ['出力', 50],
    ['法人名・団体名', 100],
    ['部署名', 100],
    ['郵便番号', 100],
    ['都道府県', 100],
    ['市区町村', 100],
    ['町域', 100],
    ['番地以降', 150],
    ['建物名等', 200],
    ['ステータス', 100],
    ['メモ', 200]
  ]);
  assert.deepEqual(orgPerson.applied, [
    ['出力', 50],
    ['法人名・団体名', 100],
    ['部署名', 100],
    ['役職名', 100],
    ['担当者名', 100],
    ['郵便番号', 100],
    ['都道府県', 100],
    ['市区町村', 100],
    ['町域', 100],
    ['番地以降', 150],
    ['建物名等', 200],
    ['ステータス', 100],
    ['メモ', 200]
  ]);
  assert.deepEqual(sender.applied, [
    ['使用', 50],
    ['氏名', 100],
    ['郵便番号', 100],
    ['都道府県', 100],
    ['市区町村', 100],
    ['町域', 100],
    ['番地以降', 150],
    ['建物名・部屋番号', 200],
    ['電話番号', 100],
    ['備考', 200]
  ]);
  assert.deepEqual(senderOrg.applied, [
    ['使用', 50],
    ['法人名・団体名', 100],
    ['部署名', 100],
    ['役職名', 100],
    ['担当者名', 100],
    ['郵便番号', 100],
    ['都道府県', 100],
    ['市区町村', 100],
    ['町域', 100],
    ['番地以降', 150],
    ['建物名等', 200],
    ['ステータス', 100],
    ['メモ', 200]
  ]);
});

test('edit trigger fills rows only when postal code column is edited', () => {
  const headers = ['出力', '氏名', '郵便番号', '都道府県'];
  const sheet = {
    getName() {
      return gas.ELS.SHEETS.PERSONAL;
    },
    getLastColumn() {
      return headers.length;
    },
    getRange(row, col, numRows, numCols) {
      assert.equal(row, 1);
      assert.equal(col, 1);
      assert.equal(numRows, 1);
      assert.equal(numCols, headers.length);
      return {
        getValues() {
          return [headers];
        }
      };
    }
  };
  function makeRange(row, col, numRows, numCols) {
    return {
      getSheet() {
        return sheet;
      },
      getRow() {
        return row;
      },
      getColumn() {
        return col;
      },
      getNumRows() {
        return numRows;
      },
      getNumColumns() {
        return numCols;
      }
    };
  }

  const calls = [];
  const originalFillRows = gas.AddressApiClient_fillRows;
  gas.AddressApiClient_fillRows = (targetSheet, startRow, rowCount, onlyOutputRows) => {
    calls.push([targetSheet.getName(), startRow, rowCount, onlyOutputRows]);
    return { updated: rowCount };
  };
  try {
    assert.deepEqual(gas.EditTrigger_handleEdit({ range: makeRange(2, 3, 1, 1) }), { updated: 1 });
    assert.deepEqual(calls, [[gas.ELS.SHEETS.PERSONAL, 2, 1, false]]);

    calls.length = 0;
    assert.equal(gas.EditTrigger_handleEdit({ range: makeRange(2, 2, 1, 1) }).updated, 0);
    assert.deepEqual(calls, []);
  } finally {
    gas.AddressApiClient_fillRows = originalFillRows;
  }
});

test('builds printable HTML PDF fallback without raw template ids', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '表面'
    },
    [{
      zip: '100-0004',
      addressLine1: '東京都千代田区大手町1-2-3 A',
      addressLine2: 'サンプルハイツ',
      addressLine3: '',
      displayName: '架空 名前 様'
    }]
  );

  assert.match(html, /@page \{ size: 210mm 297mm; margin: 0; \}/);
  assert.doesNotMatch(html, /guide-note/);
  assert.doesNotMatch(html, /guide-label/);
  assert.doesNotMatch(html, /封筒サイズ内に収まるか確認/);
  assert.doesNotMatch(html, /右上をA4角に合わせ/);
  assert.doesNotMatch(html, /長形3号 幅120mm/);
  assert.doesNotMatch(html, /高さ235mm/);
  assert.match(html, /envelope-guide/);
  assert.match(html, /\.envelope \{ width: 120mm; height: 235mm; position: absolute; left: 90mm; top: 0mm;[^}]*transform: scale\(1\);/);
  assert.match(html, /\.envelope-guide \{ outline: none; \}/);
  assert.match(html, /\.guide-cut-line \{ position: absolute; box-sizing: border-box; z-index: 35; background: #111; border: 0\.2mm solid #111; \}/);
  assert.match(html, /\.guide-cut-horizontal \{ height: 0\.6mm; \}/);
  assert.match(html, /\.guide-cut-vertical \{ width: 0\.6mm; \}/);
  assert.match(html, /class="guide-cut-line guide-cut-vertical" style="left: 90mm; top: 0mm; width: 0\.6mm; height: 235mm;"><\/div>/);
  assert.match(html, /class="guide-cut-line guide-cut-horizontal" style="left: 90mm; top: 235mm; width: 120mm; height: 0\.6mm;"><\/div>/);
  assert.doesNotMatch(html, /cut-mark/);
  assert.match(html, /zip-frame/);
  assert.match(html, /\.front-address \{ font-size: 28pt; line-height: 0\.92; \}/);
  assert.match(html, /\.front-name \{[^}]*font-size: 60pt; line-height: 1;/);
  assert.match(html, /class="vline front-address" style="width: 16mm; top: 28mm; bottom: 18mm; right: 8mm; padding-top: 1em; font-size: 28pt; line-height: 0\.92; box-sizing: border-box;">/);
  assert.match(html, /class="vline front-address" style="width: 16mm; top: 28mm; bottom: 18mm; right: 30mm; padding-top: 2em; font-size: 28pt; line-height: 0\.92; box-sizing: border-box;">/);
  assert.match(html, /class="front-name vjustify" style="width: 28mm; top: 37\.9mm; bottom: 18mm; left: 46mm; padding-top: 21\.2mm; font-size: 60pt; line-height: 1; box-sizing: border-box;">/);
  assert.doesNotMatch(html, /〒100-0004/);
  assert.match(html, /一<br>｜<br>二<br>｜<br>三<br>Ａ/);
  assert.match(html, /サ<br>ン<br>プ<br>ル<br>ハ<br>イ<br>ツ/);
  assert.match(html, /<span style="line-height: 1;">架<\/span><span style="line-height: 1;">空<\/span><span style="line-height: 1;"> <\/span><span style="line-height: 1;">名<\/span><span style="line-height: 1;">前<\/span><span style="line-height: 1;"> <\/span><span style="line-height: 1;">様<\/span>/);
  assert.doesNotMatch(html, /FRONT_NAGA3/);
});

test('renders company person recipient with company line and personal name', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '営業部',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': ''
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '表面'
    },
    [{
      recipientType: 'ORG_PERSON',
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="vline front-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 3);
  assert.match(addressStyles[0], /width: 12mm; .*right: 8mm; .*font-size: 28pt; line-height: 0\.92;/);
  assert.match(addressStyles[1], /width: 12mm; .*right: 21mm; .*font-size: 28pt; line-height: 0\.92;/);
  assert.match(addressStyles[2], /width: 12mm; .*right: 34mm; .*font-size: 28pt; line-height: 0\.92;/);
  assert.match(html, /right: 21mm;[^"]*">株<br>式<br>会<br>社<br>架<br>空<br>サ<br>ン<br>プ<br>ル<\/div>/);
  assert.match(html, /right: 34mm;[^"]*">営<br>業<br>部<\/div>/);
  assert.doesNotMatch(html, /サ<br>ン<br>プ<br>ル<br>営/);
  assert.doesNotMatch(html, /営<br>業<br>部<br>部<br>長/);
  assert.match(html, /\.front-recipient-title \{ display: block; font-size: 48pt; line-height: 1; font-weight: 400; white-space: pre; \}/);
  assert.match(html, /\.front-recipient-name \{ display: block; font-size: 60pt; line-height: 1; font-weight: 700; white-space: pre; \}/);
  assert.match(html, /class="front-recipient vjustify" style="width: 28mm; top: 37\.9mm; bottom: 18mm; left: 46mm; padding-top: 18\.2mm; line-height: 0\.94; box-sizing: border-box;">/);
  assert.match(html, /<span class="front-recipient-title" style="font-size: 41\.3pt; line-height: 0\.94;">部<\/span><span class="front-recipient-title" style="font-size: 41\.3pt; line-height: 0\.94;">長<\/span><span class="front-recipient-title" style="font-size: 41\.3pt; line-height: 0\.94;"> <\/span><span class="front-recipient-name" style="font-size: 51\.6pt; line-height: 0\.94;">架<\/span>/);
  assert.doesNotMatch(html, /class="front-title"/);
  assert.doesNotMatch(html, /御中/);
});

test('separates Naga3 company person address into four columns without moving name', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '営業部',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': 'サンプルビル'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '表面'
    },
    [{
      recipientType: 'ORG_PERSON',
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="vline front-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 4);
  assert.match(addressStyles[0], /width: 8\.8mm; .*right: 8mm; .*font-size: 23\.7pt; line-height: 0\.92;/);
  assert.match(addressStyles[1], /width: 8\.8mm; .*right: 17\.7mm; .*font-size: 23\.7pt; line-height: 0\.92;/);
  assert.match(addressStyles[2], /width: 8\.8mm; .*right: 27\.4mm; .*font-size: 23\.7pt; line-height: 0\.92;/);
  assert.match(addressStyles[3], /width: 8\.8mm; .*right: 37\.1mm; .*font-size: 23\.7pt; line-height: 0\.92;/);
  assert.doesNotMatch(html, /right: 52mm/);
  assert.doesNotMatch(html, /・/);
  assert.match(html, /right: 17\.7mm;[^"]*">サ<br>ン<br>プ<br>ル<br>ビ<br>ル<\/div>/);
  assert.match(html, /right: 27\.4mm;[^"]*">株<br>式<br>会<br>社<br>架<br>空<br>サ<br>ン<br>プ<br>ル<\/div>/);
  assert.match(html, /right: 37\.1mm;[^"]*">営<br>業<br>部<\/div>/);
  assert.match(html, /class="front-recipient vjustify" style="width: 28mm; top: 37\.9mm; bottom: 18mm; left: 46mm; padding-top: 18\.2mm; line-height: 0\.94; box-sizing: border-box;">/);
});

test('fits long Naga3 company person address across four separated columns', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプルホールディングス国際営業企画ソリューション本部',
    '部署名': '第一営業企画ソリューション統括部法人第一課',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': 'サンプルビル'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '表面'
    },
    [{
      recipientType: 'ORG_PERSON',
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="vline front-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 4);
  assert.match(addressStyles[0], /width: 8\.8mm; .*font-size: 1[89]pt; line-height: 0\.78;/);
  assert.match(addressStyles[1], /width: 8\.8mm; .*font-size: 1[89]pt; line-height: 0\.78;/);
  assert.match(addressStyles[2], /width: 8\.8mm; .*font-size: 1[89]pt; line-height: 0\.78;/);
  assert.match(addressStyles[3], /width: 8\.8mm; .*font-size: 1[89]pt; line-height: 0\.78;/);
  assert.match(html, /class="front-recipient vjustify" style="width: 28mm; top: 37\.9mm; bottom: 18mm; left: 46mm;/);
  assert.match(html, /株<br>式<br>会<br>社<br>架<br>空<br>サ<br>ン<br>プ<br>ル<br>ホ<br>｜<br>ル<br>デ<br>ィ<br>ン<br>グ<br>ス<br>国<br>際<br>営<br>業<br>企<br>画<br>ソ<br>リ<br>ュ<br>｜<br>シ<br>ョ<br>ン<br>本<br>部/);
  assert.match(html, /第<br>一<br>営<br>業<br>企<br>画<br>ソ<br>リ<br>ュ<br>｜<br>シ<br>ョ<br>ン<br>統<br>括<br>部<br>法<br>人<br>第<br>一<br>課/);
  assert.doesNotMatch(html, /right: 52mm/);
});

test('fits long Naga3 recipient title by reducing title scale and name size', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '営業部',
    '役職名': '上席執行役員営業企画本部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': 'サンプルビル'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '表面'
    },
    [{
      recipientType: 'ORG_PERSON',
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  assert.match(html, /class="front-recipient vjustify" style="width: 28mm; top: 37\.9mm; bottom: 18mm; left: 46mm; padding-top: 11\.8mm; line-height: 0\.86; box-sizing: border-box;">/);
  assert.match(html, /<span class="front-recipient-title" style="font-size: 22\.7pt; line-height: 0\.86;">上<\/span>/);
  assert.match(html, /<span class="front-recipient-name" style="font-size: 33\.4pt; line-height: 0\.86;">架<\/span>/);
  assert.doesNotMatch(html, /font-size: 48pt; line-height: 0\.85/);
});

test('renders company person title inline with horizontal personal name', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '営業部',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': ''
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_YONAGA3',
      orientation: 'landscape',
      envelopeSize: '235x120mm',
      side: '表面'
    },
    [{
      recipientType: 'ORG_PERSON',
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  assert.doesNotMatch(html, /class="h-title hjustify"/);
  assert.match(html, /class="h-address" style="top: 10mm; left: 28\.2mm; right: 42mm; font-size: 24pt; line-height: 1\.18;">/);
  assert.match(html, /東京都千代田区大手町1-2-3<\/div><div class="h-address-line" style="padding-left: 1em; box-sizing: border-box; font-size: 24pt; line-height: 1\.18;">株式会社架空サンプル<\/div><div class="h-address-line" style="padding-left: 1em; box-sizing: border-box; font-size: 24pt; line-height: 1\.18;">営業部<\/div>/);
  assert.match(html, /class="h-name hjustify" style="top: 50\.7mm; left: 36\.7mm; right: 42mm; font-size: 48pt; line-height: 1\.1;">/);
  assert.match(html, /<span class="h-name-title" style="font-size: 38\.4pt; line-height: 1\.1; font-weight: 400;">部<\/span><span class="h-name-title" style="font-size: 38\.4pt; line-height: 1\.1; font-weight: 400;">長<\/span><span class="h-name-title" style="font-size: 38\.4pt; line-height: 1\.1; font-weight: 400;"> <\/span><span class="h-name-person" style="font-size: 48pt; line-height: 1\.1; font-weight: 700;">架<\/span>/);
});

test('fits long Younaga3 company person address across four separated horizontal lines', () => {
  const fields = gas.AddressNormalizer_buildOrgPersonPrintFields({
    '法人名・団体名': '株式会社架空サンプルホールディングス国際営業企画ソリューション本部',
    '部署名': '第一営業企画ソリューション統括部法人第一課',
    '役職名': '上席執行役員営業企画本部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-2-3',
    '建物名等': 'サンプルビル'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_YONAGA3',
      orientation: 'landscape',
      envelopeSize: '235x120mm',
      side: '表面'
    },
    [{
      recipientType: 'ORG_PERSON',
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  assert.match(html, /class="h-address" style="top: 10mm; left: 28\.2mm; right: 42mm; font-size: 24pt; line-height: 1\.1[78];">/);
  assert.match(html, /東京都千代田区大手町1-2-3<\/div><div class="h-address-line" style="padding-left: 1em; box-sizing: border-box; font-size: 24pt; line-height: 1\.1[78];">サンプルビル<\/div><div class="h-address-line" style="padding-left: 1em; box-sizing: border-box; font-size: 13\.7pt; line-height: 1\.1[78];">株式会社架空サンプルホールディングス国際営業企画ソリューション本部<\/div><div class="h-address-line" style="padding-left: 1em; box-sizing: border-box; font-size: 21\.2pt; line-height: 1\.1[78];">第一営業企画ソリューション統括部法人第一課<\/div>/);
  assert.doesNotMatch(html, /class="h-title hjustify"/);
  assert.match(html, /class="h-name hjustify" style="top: 50\.7mm; left: 36\.7mm; right: 42mm; font-size: 30pt; line-height: 1\.1;">/);
  assert.match(html, /<span class="h-name-title" style="font-size: 20\.4pt; line-height: 1\.1; font-weight: 400;">上<\/span>/);
  assert.match(html, /<span class="h-name-person" style="font-size: 30pt; line-height: 1\.1; font-weight: 700;">架<\/span>/);
  assert.doesNotMatch(html, /株式会社架空サンプルホールディングス国際営業企画ソリューション本部 第一営業企画/);
});

test('renders Younaga3 horizontal front with larger justified name', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_YONAGA3',
      orientation: 'landscape',
      envelopeSize: '235x120mm',
      side: '表面'
    },
    [{
      zip: '100-0004',
      addressLine1: '東京都千代田区大手町1-2-3',
      addressLine2: 'サンプルハイツ',
      addressLine3: '',
      addressLine4: '',
      displayName: '架空 名前 様'
    }]
  );

  assert.match(html, /@page \{ size: 297mm 210mm; margin: 0; \}/);
  assert.doesNotMatch(html, /guide-note/);
  assert.doesNotMatch(html, /guide-label/);
  assert.doesNotMatch(html, /封筒サイズ内に収まるか確認/);
  assert.doesNotMatch(html, /右上をA4角に合わせ/);
  assert.match(html, /envelope-guide/);
  assert.match(html, /\.envelope \{ width: 235mm; height: 120mm; position: absolute; left: 62mm; top: 0mm;[^}]*transform: scale\(1\);/);
  assert.match(html, /class="guide-cut-line guide-cut-vertical" style="left: 62mm; top: 0mm; width: 0\.6mm; height: 120mm;"><\/div>/);
  assert.match(html, /class="guide-cut-line guide-cut-horizontal" style="left: 62mm; top: 120mm; width: 235mm; height: 0\.6mm;"><\/div>/);
  assert.match(html, /\.zip-frame-vertical \.zip-cell \{ width: 6\.4mm; height: 6\.8mm; border-width: 0\.3mm; line-height: 6\.6mm; font-size: 14pt; \}/);
  assert.match(html, /class="zip-frame zip-frame-vertical" style="top: 60\.4mm; right: 8mm;">/);
  assert.doesNotMatch(html, /<span class="zip-hyphen">/);
  assert.match(html, /<span class="zip-cell">1<\/span><span class="zip-cell">0<\/span><span class="zip-cell">0<\/span><span class="zip-cell">0<\/span><span class="zip-cell">0<\/span><span class="zip-cell">0<\/span><span class="zip-cell">4<\/span>/);
  assert.match(html, /\.h-address \{ position: absolute; font-size: 24pt; line-height: 1\.18; \}/);
  assert.match(html, /\.h-address-line \{ white-space: nowrap; \}/);
  assert.match(html, /\.h-name \{ position: absolute; font-size: 48pt; line-height: 1\.1;/);
  assert.match(html, /\.hjustify \{ display: flex; align-items: center; justify-content: space-between; white-space: nowrap; \}/);
  assert.match(html, /class="h-address" style="top: 10mm; left: 28\.2mm; right: 42mm; font-size: 24pt; line-height: 1\.18;">/);
  assert.match(html, /<div class="h-address-line" style="padding-left: 0em; box-sizing: border-box; font-size: 24pt; line-height: 1\.18;">東京都千代田区大手町1-2-3<\/div><div class="h-address-line" style="padding-left: 1em; box-sizing: border-box; font-size: 24pt; line-height: 1\.18;">サンプルハイツ<\/div>/);
  assert.match(html, /class="h-name hjustify" style="top: 50\.7mm; left: 36\.7mm; right: 42mm; font-size: 48pt; line-height: 1\.1;">/);
  const addressTopMm = Number(html.match(/class="h-address" style="top: ([0-9.]+)mm;/)[1]);
  const nameTopMm = Number(html.match(/class="h-name hjustify" style="top: ([0-9.]+)mm;/)[1]);
  assert.ok(nameTopMm - (addressTopMm + 2 * 24 * 0.352778 * 1.18) > 8);
  assert.match(html, /<span>架<\/span><span>空<\/span><span> <\/span><span>名<\/span><span>前<\/span><span> <\/span><span>様<\/span>/);
});

test('renders Younaga3 horizontal backside sender', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_YONAGA3',
      orientation: 'landscape',
      envelopeSize: '235x120mm',
      side: '裏面'
    },
    [{
      zip: '100-0004',
      addressLine1: '東京都千代田区大手町1-2-3',
      addressLine2: 'サンプルハイツ',
      addressLine3: '',
      displayName: '架空 差出'
    }]
  );

  assert.match(html, /@page \{ size: 297mm 210mm; margin: 0; \}/);
  assert.doesNotMatch(html, /guide-note/);
  assert.doesNotMatch(html, /guide-label/);
  assert.doesNotMatch(html, /封筒サイズ内に収まるか確認/);
  assert.doesNotMatch(html, /左下をA4角に合わせ/);
  assert.match(html, /\.envelope \{ width: 235mm; height: 120mm; position: absolute; left: 0mm; top: 90mm;[^}]*transform: scale\(1\);/);
  assert.match(html, /class="guide-cut-line guide-cut-horizontal" style="left: 0mm; top: 90mm; width: 235mm; height: 0\.6mm;"><\/div>/);
  assert.match(html, /class="guide-cut-line guide-cut-vertical" style="left: 235mm; top: 90mm; width: 0\.6mm; height: 120mm;"><\/div>/);
  assert.match(html, /\.zip-frame-vertical \.zip-cell \{ width: 6\.4mm; height: 6\.8mm; border-width: 0\.3mm; line-height: 6\.6mm; font-size: 12pt; \}/);
  assert.match(html, /\.h-back-sender \{ position: absolute; font-size: 13pt; line-height: 1\.32; text-align: right;/);
  assert.match(html, /\.h-back-sender-name \{ position: absolute; font-size: 26pt; line-height: 1\.1;/);
  assert.match(html, /class="zip-frame zip-frame-vertical" style="top: 63\.6mm; left: 125\.7mm;">/);
  assert.match(html, /class="h-back-sender" style="top: 66\.6mm; left: 137\.1mm; right: 24mm;">東京都千代田区大手町1-2-3<\/div>/);
  assert.match(html, /class="h-back-sender" style="top: 73\.2mm; left: 137\.1mm; right: 24mm;">サンプルハイツ<\/div>/);
  assert.match(html, /class="h-back-sender-name" style="top: 86\.8mm; left: 137\.1mm; right: 24mm;">架空 差出<\/div>/);
  assert.doesNotMatch(html, /class="zip-frame" style="top: 69\.6mm; left: 136\.3mm;">/);
  assert.doesNotMatch(html, /一<br>｜<br>二/);
});

test('renders Kaku2 vertical front with large indented justified name', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'FRONT_KAKU2',
      orientation: 'portrait',
      envelopeSize: '240x332mm',
      side: '表面'
    },
    [{
      zip: '100-0004',
      addressLine1: '東京都千代田区大手町1-2-3 A',
      addressLine2: 'サンプルハイツ',
      addressLine3: '',
      displayName: '架空 名前 様'
    }]
  );

  assert.match(html, /@page \{ size: 210mm 297mm; margin: 0; \}/);
  assert.doesNotMatch(html, /guide-note/);
  assert.doesNotMatch(html, /guide-label/);
  assert.doesNotMatch(html, /封筒サイズ内に収まるか確認/);
  assert.doesNotMatch(html, /右上をA4角に合わせ/);
  assert.match(html, /class="envelope envelope-guide"/);
  assert.match(html, /\.envelope \{ width: 240mm; height: 332mm; position: absolute; left: 24mm; top: 0mm;[^}]*transform: scale\(0\.775\);/);
  assert.match(html, /class="guide-cut-line guide-cut-vertical" style="left: 24mm; top: 0mm; width: 0\.6mm; height: 257\.3mm;"><\/div>/);
  assert.match(html, /class="guide-cut-line guide-cut-horizontal" style="left: 24mm; top: 257\.3mm; width: 186mm; height: 0\.6mm;"><\/div>/);
  assert.match(html, /\.zip-frame \{ position: absolute; display: flex; align-items: center; gap: 1\.5mm;/);
  assert.match(html, /\.zip-cell \{ width: 10mm; height: 13\.5mm; box-sizing: border-box; border: 0\.4mm solid #d6422d; text-align: center; line-height: 13\.1mm; font-size: 18pt; \}/);
  assert.match(html, /\.zip-cell-head \{ border-width: 0\.7mm; \}/);
  assert.match(html, /\.zip-hyphen \{ width: 2\.5mm; text-align: center; color: #d6422d; font-size: 18pt; line-height: 13\.1mm; \}/);
  assert.match(html, /class="zip-frame" style="top: 18mm; right: 18mm;">/);
  assert.match(html, /\.front-address \{ font-size: 30pt; line-height: 0\.92; \}/);
  assert.match(html, /\.front-name \{[^}]*font-size: 64pt; line-height: 1;/);
  assert.match(html, /class="vline front-address" style="width: 18mm; top: 30mm; bottom: 22mm; right: 16mm; padding-top: 1em; font-size: 30pt; line-height: 0\.92; box-sizing: border-box;">/);
  assert.match(html, /class="vline front-address" style="width: 18mm; top: 30mm; bottom: 22mm; right: 40mm; padding-top: 2em; font-size: 30pt; line-height: 0\.92; box-sizing: border-box;">/);
  assert.match(html, /class="front-name vjustify" style="width: 34mm; top: 40\.6mm; bottom: 22mm; left: 103mm; padding-top: 22\.6mm; font-size: 64pt; line-height: 1; box-sizing: border-box;">/);
  assert.match(html, /<span style="line-height: 1;">架<\/span><span style="line-height: 1;">空<\/span><span style="line-height: 1;"> <\/span><span style="line-height: 1;">名<\/span><span style="line-height: 1;">前<\/span><span style="line-height: 1;"> <\/span><span style="line-height: 1;">様<\/span>/);
  assert.match(html, /一<br>｜<br>二<br>｜<br>三<br>Ａ/);
});

test('chunks envelope PDF pages separately from old A4 label capacity', () => {
  const rows = Array.from({ length: 21 }, (_, i) => ({ id: i + 1 }));
  const chunks = gas.HtmlPdfExportService_chunkRecipients_(rows);
  assert.equal(JSON.stringify(chunks.map((chunk) => chunk.length)), JSON.stringify([20, 1]));
});

test('renders Kaku2 backside sender with larger postal frame and sender text', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_KAKU2',
      orientation: 'portrait',
      envelopeSize: '240x332mm',
      side: '裏面'
    },
    [{
      zip: '100-0004',
      addressLine1: '東京都千代田区大手町1-2-3',
      addressLine2: 'サンプルハイツ',
      addressLine3: '',
      displayName: '架空 差出'
    }]
  );

  assert.doesNotMatch(html, /guide-note/);
  assert.doesNotMatch(html, /guide-label/);
  assert.doesNotMatch(html, /封筒サイズ内に収まるか確認/);
  assert.doesNotMatch(html, /左下をA4角に合わせ/);
  assert.match(html, /\.envelope \{ width: 240mm; height: 332mm; position: absolute; left: 0mm; top: 39\.7mm;[^}]*transform: scale\(0\.775\);/);
  assert.match(html, /class="guide-cut-line guide-cut-horizontal" style="left: 0mm; top: 39\.7mm; width: 186mm; height: 0\.6mm;"><\/div>/);
  assert.match(html, /class="guide-cut-line guide-cut-vertical" style="left: 186mm; top: 39\.7mm; width: 0\.6mm; height: 257\.3mm;"><\/div>/);
  assert.match(html, /\.zip-frame \{ position: absolute; display: flex; align-items: center; gap: 1\.5mm;/);
  assert.match(html, /\.zip-cell \{ width: 10mm; height: 13\.5mm; box-sizing: border-box; border: 0\.4mm solid #d6422d; text-align: center; line-height: 13\.1mm; font-size: 18pt; \}/);
  assert.match(html, /\.zip-cell-head \{ border-width: 0\.7mm; \}/);
  assert.match(html, /\.zip-hyphen \{ width: 2\.5mm; text-align: center; color: #d6422d; font-size: 18pt; line-height: 13\.1mm; \}/);
  assert.match(html, /\.back-address \{[^}]*font-size: 18pt; line-height: 1\.08;/);
  assert.match(html, /\.back-name \{[^}]*font-size: 36pt; line-height: 1\.16;/);
  assert.match(html, /class="zip-frame" style="top: 173mm; left: 37mm;">/);
  assert.match(html, /class="back-address" style="width: 14mm; left: 102mm; top: 197mm;/);
  assert.match(html, /class="back-address" style="width: 14mm; left: 84mm; bottom: [0-9.]+mm;/);
  assert.match(html, /class="back-name vjustify" style="width: 32mm; top: 197mm; bottom: [0-9.]+mm; left: 42mm; padding-top: 2em; box-sizing: border-box;/);
  assert.match(html, /<span class="zip-cell zip-cell-head">1<\/span>/);
  assert.match(html, /<span>架<\/span><span>空<\/span>/);
  assert.doesNotMatch(html, /class="zip-frame" style="top: 173mm; left: 72mm;">/);
});

test('renders Naga3 backside with horizontal postal code and vertical sender', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '裏面'
    },
	    [{
	      zip: '100-0004',
	      addressLine1: '東京都千代田区大手町1-2-3',
	      addressLine2: 'サンプルハイツ',
	      addressLine3: '',
	      displayName: '架空 差出'
	    }]
  );

  assert.match(html, /@page \{ size: 210mm 297mm; margin: 0; \}/);
  assert.doesNotMatch(html, /guide-note/);
  assert.doesNotMatch(html, /guide-label/);
  assert.doesNotMatch(html, /封筒サイズ内に収まるか確認/);
  assert.doesNotMatch(html, /左下をA4角に合わせ/);
  assert.doesNotMatch(html, /長形3号 幅120mm/);
  assert.doesNotMatch(html, /高さ235mm/);
  assert.match(html, /envelope-guide/);
  assert.match(html, /\.envelope \{ width: 120mm; height: 235mm; position: absolute; left: 0mm; top: 62mm;[^}]*transform: scale\(1\);/);
  assert.match(html, /class="guide-cut-line guide-cut-horizontal" style="left: 0mm; top: 62mm; width: 120mm; height: 0\.6mm;"><\/div>/);
  assert.match(html, /class="guide-cut-line guide-cut-vertical" style="left: 120mm; top: 62mm; width: 0\.6mm; height: 235mm;"><\/div>/);
  assert.doesNotMatch(html, /cut-mark/);
  assert.match(html, /back-address/);
  assert.match(html, /back-name/);
  assert.match(html, /\.back-address \{[^}]*font-size: 11\.5pt; line-height: 1\.08;/);
  assert.match(html, /\.back-name \{[^}]*font-size: 23pt; line-height: 1\.16;/);
  assert.match(html, /class="back-address" style="width: 8\.5mm; left: 50\.5mm; top: 136mm;/);
  assert.match(html, /class="back-address" style="width: 8\.5mm; left: 40\.5mm; bottom: [0-9.]+mm;/);
  assert.match(html, /justify-content: space-between/);
  assert.match(html, /class="back-name vjustify" style="width: 16mm; top: 136mm; bottom: [0-9.]+mm; left: 22mm; padding-top: 2em; box-sizing: border-box;/);
  assert.match(html, /<span class="zip-cell zip-cell-head">1<\/span>/);
  assert.match(html, /<span>架<\/span><span>空<\/span>/);
  assert.match(html, /一<br>｜<br>二<br>｜<br>三/);
  assert.match(html, /サ<br>ン<br>プ<br>ル<br>ハ<br>イ<br>ツ/);
  assert.doesNotMatch(html, /sender-block/);
  assert.doesNotMatch(html, /back-address-indent/);
  assert.doesNotMatch(html, /東京都千代田区大手町 1-2-3/);
  assert.doesNotMatch(html, />1-2-3</);
});

test('fits four personal sender address lines on Naga3 backside without moving sender name', () => {
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '裏面'
    },
    [{
      zip: '100-0004',
      addressLine1: '東京都千代田区大手町1-2-3',
      addressLine2: 'サンプルハイツ',
      addressLine3: '方書一',
      addressLine4: '方書二',
      displayName: '架空 差出'
    }]
  );

  const addressStyles = [...html.matchAll(/class="back-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 4);
  assert.match(addressStyles[0], /width: 5\.5mm; left: 54\.5mm; top: 136mm/);
  assert.match(addressStyles[1], /width: 5\.5mm; left: 49mm; bottom: [0-9.]+mm/);
  assert.match(addressStyles[2], /width: 5\.5mm; left: 43\.5mm; bottom: [0-9.]+mm/);
  assert.match(addressStyles[3], /width: 5\.5mm; left: 38mm; bottom: [0-9.]+mm/);
  assert.match(html, /class="back-name vjustify" style="width: 16mm; top: 136mm; bottom: [0-9.]+mm; left: 22mm; padding-top: 2em; box-sizing: border-box;/);
  assert.doesNotMatch(html, /left: 20\.5mm/);
});

test('renders corporate person sender on Naga3 backside with company department title and person', () => {
  const fields = gas.AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '営業部',
    '役職名': '部長',
    '担当者名': '架空 担当',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-1-1',
    '建物名等': 'サンプルビル'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '裏面'
    },
    [{
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="back-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 4);
  assert.match(html, /東<br>京<br>都<br>千<br>代<br>田<br>区<br>大<br>手<br>町<br>一<br>｜<br>一<br>｜<br>一/);
  assert.match(html, /サ<br>ン<br>プ<br>ル<br>ビ<br>ル/);
  assert.match(html, /株<br>式<br>会<br>社<br>架<br>空<br>サ<br>ン<br>プ<br>ル/);
  assert.match(html, /営<br>業<br>部/);
  const titleMatch = html.match(/font-size: ([0-9.]+)pt; line-height: ([0-9.]+); font-weight: 400;">部<\/span>/);
  const nameMatch = html.match(/font-size: ([0-9.]+)pt; line-height: ([0-9.]+); font-weight: 600;">架<\/span>/);
  assert.ok(Number(titleMatch[1]) < 18.4);
  assert.equal(Number(titleMatch[2]), 0.92);
  assert.ok(Number(nameMatch[1]) < 23);
  assert.equal(Number(nameMatch[2]), 0.92);
  assert.match(html, /font-size: [0-9.]+pt; line-height: 0\.92; font-weight: 400;">長<\/span><span style="font-size: [0-9.]+pt; line-height: 0\.92; font-weight: 400;"> <\/span><span style="font-size: [0-9.]+pt; line-height: 0\.92; font-weight: 600;">架<\/span>/);
  assert.doesNotMatch(html, /御中|様/);
});

test('renders corporate sender without person using organization department as sender name', () => {
  const fields = gas.AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプル',
    '部署名': '総務部',
    '役職名': '',
    '担当者名': '',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町',
    '番地以降': '1-1-1',
    '建物名等': 'サンプルビル'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '裏面'
    },
    [{
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="back-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 2);
  assert.match(html, /東<br>京<br>都<br>千<br>代<br>田<br>区<br>大<br>手<br>町<br>一<br>｜<br>一<br>｜<br>一/);
  assert.match(html, /サ<br>ン<br>プ<br>ル<br>ビ<br>ル/);
  assert.match(html, /class="back-name vjustify"[^>]*><span>株<\/span><span>式<\/span><span>会<\/span><span>社<\/span><span>架<\/span><span>空<\/span><span>サ<\/span><span>ン<\/span><span>プ<\/span><span>ル<\/span><span> <\/span><span>総<\/span><span>務<\/span><span>部<\/span>/);
  assert.doesNotMatch(html, /御中|様/);
});

test('shrinks long vertical backside sender text to fit inside Naga3 frame', () => {
  const fields = gas.AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプルホールディングス関西第一営業統括本部',
    '部署名': 'デジタルソリューション営業企画管理部',
    '役職名': 'シニアマネージャー兼統括責任者',
    '担当者名': '架空 担当 長名',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町一丁目二丁目三丁目東西南北中央通り',
    '番地以降': '1-1-1-1-1-1-1',
    '建物名等': 'サンプルハイツグランドタワー'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_NAGA3',
      orientation: 'portrait',
      envelopeSize: '120x235mm',
      side: '裏面'
    },
    [{
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="back-address" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 4);
  const addressFontPt = Number(addressStyles[0].match(/font-size: ([0-9.]+)pt/)[1]);
  const addressLineHeight = Number(addressStyles[0].match(/line-height: ([0-9.]+)/)[1]);
  assert.ok(addressFontPt < 11.5);
  assert.ok(addressLineHeight < 1.08);
  assert.match(addressStyles[1], /bottom: 8mm/);

  const nameStyle = html.match(/class="back-name vjustify" style="([^"]+)"/)[1];
  const nameFontPt = Number(nameStyle.match(/font-size: ([0-9.]+)pt/)[1]);
  const nameLineHeight = Number(nameStyle.match(/line-height: ([0-9.]+)/)[1]);
  assert.ok(nameFontPt < 23);
  assert.ok(nameLineHeight < 1.16);
  assert.match(html, /font-size: [0-9.]+pt; line-height: [0-9.]+; font-weight: 600;">架<\/span>/);
});

test('shrinks long horizontal backside sender text without moving Younaga3 positions', () => {
  const fields = gas.AddressNormalizer_buildSenderOrgPrintFields({
    '法人名・団体名': '株式会社架空サンプルホールディングス関西第一営業統括本部',
    '部署名': 'デジタルソリューション営業企画管理部',
    '役職名': 'シニアマネージャー兼統括責任者',
    '担当者名': '架空 担当 長名',
    '郵便番号': '1000004',
    '都道府県': '東京都',
    '市区町村': '千代田区',
    '町域': '大手町一丁目二丁目三丁目東西南北中央通り',
    '番地以降': '1-1-1-1-1-1-1',
    '建物名等': 'サンプルハイツグランドタワー'
  });
  const html = gas.HtmlPdfExportService_buildHtml_(
    {
      templateId: 'BACK_YONAGA3',
      orientation: 'landscape',
      envelopeSize: '235x120mm',
      side: '裏面'
    },
    [{
      zip: fields.zip,
      addressLine1: fields.addressLine1,
      addressLine2: fields.addressLine2,
      addressLine3: fields.addressLine3,
      addressLine4: fields.addressLine4,
      recipientTitle: fields.recipientTitle,
      displayName: fields.displayName
    }]
  );

  const addressStyles = [...html.matchAll(/class="h-back-sender" style="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(addressStyles.length, 4);
  assert.match(addressStyles[0], /top: 66\.6mm; left: 137\.1mm; right: 24mm/);
  assert.match(addressStyles[1], /top: 73\.2mm; left: 137\.1mm; right: 24mm/);
  assert.match(addressStyles[2], /top: 79\.8mm; left: 137\.1mm; right: 24mm/);
  assert.match(addressStyles[3], /top: 86\.4mm; left: 137\.1mm; right: 24mm/);
  const addressFontValues = addressStyles.map((style) => style.match(/font-size: ([0-9.]+)pt/)).filter(Boolean).map((match) => Number(match[1]));
  assert.ok(addressFontValues.length > 0);
  const smallestAddressFontPt = Math.min(...addressFontValues);
  assert.ok(smallestAddressFontPt < 13);

  const nameStyle = html.match(/class="h-back-sender-name" style="([^"]+)"/)[1];
  const nameFontPt = Number(nameStyle.match(/font-size: ([0-9.]+)pt/)[1]);
  assert.match(nameStyle, /top: 100mm; left: 137\.1mm; right: 24mm/);
  assert.ok(nameFontPt < 26);
  assert.match(html, /<span style="font-size: [0-9.]+pt; line-height: 1\.1; font-weight: 400;">シニアマネージャー兼統括責任者<\/span>/);
});
