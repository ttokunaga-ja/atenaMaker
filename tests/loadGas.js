const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadGasModules(filenames) {
  const sandbox = {
    console,
    SpreadsheetApp: {
      BorderStyle: { SOLID: 'SOLID' }
    },
    DriveApp: undefined,
    Utilities: {
      formatDate: () => '20260608-120000'
    },
    PropertiesService: undefined,
    CacheService: undefined,
    UrlFetchApp: undefined,
    ScriptApp: undefined
  };
  vm.createContext(sandbox);

  const root = path.resolve(__dirname, '..');
  for (const name of filenames) {
    const fullPath = path.join(root, name);
    const code = fs.readFileSync(fullPath, 'utf8');
    vm.runInContext(code, sandbox, { filename: name });
  }
  return sandbox;
}

module.exports = { loadGasModules };
