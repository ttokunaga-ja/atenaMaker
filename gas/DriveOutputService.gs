function DriveOutputService_ensureFolderStructure() {
  var root = DriveOutputService_getOrCreateFolderByName_('宛名自動作成', null);
  var output = DriveOutputService_getOrCreateChildFolder_(root, 'PDF');
  DriveOutputService_migrateLegacyFolderStructure_(root, output);
  return {
    root: root,
    output: output
  };
}

function DriveOutputService_savePdf(blob, fileName) {
  var settings = Config_getSettings();
  var outputRoot = settings.outputRootFolderId
    ? DriveApp.getFolderById(settings.outputRootFolderId)
    : DriveOutputService_ensureFolderStructure().output;
  return outputRoot.createFile(blob.setName(fileName));
}

function DriveOutputService_getOrCreateFolderByName_(name, parent) {
  if (parent) return DriveOutputService_getOrCreateChildFolder_(parent, name);
  var folders = DriveApp.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(name);
}

function DriveOutputService_getOrCreateChildFolder_(parent, name) {
  var folders = parent.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return parent.createFolder(name);
}

function DriveOutputService_migrateLegacyFolderStructure_(root, output) {
  DriveOutputService_moveLegacyFilesTo_(root, '00_Master', root);
  DriveOutputService_moveLegacyFilesTo_(root, '01_Output_PDF', output);
  DriveOutputService_trashLegacyFolderIfEmpty_(root, '02_Archive');
  DriveOutputService_trashLegacyFolderIfEmpty_(root, '03_Backup');
  DriveOutputService_trashLegacyFolderIfEmpty_(root, '99_Dev');
}

function DriveOutputService_moveLegacyFilesTo_(root, folderName, destination) {
  var folders = root.getFoldersByName(folderName);
  while (folders.hasNext()) {
    var folder = folders.next();
    DriveOutputService_moveFilesRecursively_(folder, destination);
    folder.setTrashed(true);
  }
}

function DriveOutputService_moveFilesRecursively_(folder, destination) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    files.next().moveTo(destination);
  }
  var folders = folder.getFolders();
  while (folders.hasNext()) {
    DriveOutputService_moveFilesRecursively_(folders.next(), destination);
  }
}

function DriveOutputService_trashLegacyFolderIfEmpty_(root, folderName) {
  var folders = root.getFoldersByName(folderName);
  while (folders.hasNext()) {
    var folder = folders.next();
    if (DriveOutputService_folderIsEmpty_(folder)) folder.setTrashed(true);
  }
}

function DriveOutputService_folderIsEmpty_(folder) {
  return !folder.getFiles().hasNext() && !folder.getFolders().hasNext();
}
