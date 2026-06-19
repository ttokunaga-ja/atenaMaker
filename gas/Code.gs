function onOpen() {
  Menu_onOpen();
}

function EnvelopeLabelSystem_setup() {
  return Setup_initializeSystem();
}

function EnvelopeLabelSystem_runSelfTest() {
  return TestRunner_run();
}

function EnvelopeLabelSystem_syncColumnWidths() {
  var ss = Config_getSpreadsheet();
  Setup_syncInputColumnWidths(ss);
  return { message: 'Input column widths synced from 個人_宛名_様_表面.' };
}

function EnvelopeLabelSystem_setupPrintSettings() {
  var ss = Config_getSpreadsheet();
  Setup_initializePrintSettings(ss);
  return { message: 'Print settings initialized.' };
}

function EnvelopeLabelSystem_print() {
  return JobService_printFromSettings();
}

function EnvelopeLabelSystem_installTriggers() {
  var ss = Config_getSpreadsheet();
  Setup_applyValidation(ss);
  Setup_applyInputFormatting(ss);
  var printSheet = ss.getSheetByName(ELS.SHEETS.PRINT_SETTINGS);
  if (printSheet) Setup_applyPrintSettingsValidation_(printSheet);
  Setup_ensureInstallableTriggers(ss);
  return { message: 'Auto address completion trigger installed.' };
}

function EnvelopeLabelSystem_onEdit(e) {
  return EditTrigger_handleEdit(e);
}
