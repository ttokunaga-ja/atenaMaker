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
