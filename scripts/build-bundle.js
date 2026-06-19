const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const gasDir = path.join(root, 'gas');
const distDir = path.join(root, 'dist');

const files = [
  'Constants.gs',
  'Code.gs',
  'EditTrigger.gs',
  'Menu.gs',
  'Config.gs',
  'SheetRepository.gs',
  'Setup.gs',
  'AddressNormalizer.gs',
  'PostalCodeClient.gs',
  'AddressApiClient.gs',
  'RecipientRepository.gs',
  'LabelTemplateRepository.gs',
  'HtmlPdfExportService.gs',
  'DriveOutputService.gs',
  'JobService.gs',
  'LoggerService.gs',
  'TestRunner.gs'
];

fs.mkdirSync(distDir, { recursive: true });

const chunks = files.map((file) => {
  const body = fs.readFileSync(path.join(gasDir, file), 'utf8').trimEnd();
  return `// ===== ${file} =====\n${body}\n`;
});

fs.writeFileSync(path.join(distDir, 'Code.gs'), chunks.join('\n'), 'utf8');
fs.copyFileSync(path.join(gasDir, 'appsscript.json'), path.join(distDir, 'appsscript.json'));

console.log(`Wrote ${path.join(distDir, 'Code.gs')}`);
console.log(`Wrote ${path.join(distDir, 'appsscript.json')}`);
