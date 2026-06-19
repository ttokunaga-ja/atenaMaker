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
