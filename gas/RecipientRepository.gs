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
