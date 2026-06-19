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
