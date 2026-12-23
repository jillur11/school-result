const { app, BrowserWindow, ipcMain, dialog, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { openDatabase, isBackup } = require('./db');

// একই সময়ে অ্যাপের একটি মাত্র কপি চলবে
if (!app.requestSingleInstanceLock()) app.exit();
app.on('second-instance', () => {
  const [win] = BrowserWindow.getAllWindows();
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

function today() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

app.whenReady().then(() => {
  const dbFile = path.join(app.getPath('userData'), 'school.db');
  const backupDir = path.join(app.getPath('documents'), 'SchoolResultBackup');
  let db = openDatabase(dbFile);

  // দিনে একটি অটো ব্যাকআপ, সর্বশেষ ৩০টি রাখা হয়
  function autoBackup() {
    try {
      if (db.list().length === 0) return;
      fs.mkdirSync(backupDir, { recursive: true });
      db.backup(path.join(backupDir, 'auto-' + today() + '.db'));
      const old = fs.readdirSync(backupDir).filter((f) => /^auto-.*\.db$/.test(f)).sort().slice(0, -30);
      for (const f of old) fs.rmSync(path.join(backupDir, f));
    } catch (error) {
      dialog.showErrorBox('অটো ব্যাকআপ হয়নি', error.message);
    }
  }
  autoBackup();
  app.on('will-quit', autoBackup);

  ipcMain.handle('backup:folder', () => backupDir);

  ipcMain.handle('backup:save', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const picked = await dialog.showSaveDialog(win, {
      defaultPath: path.join(app.getPath('documents'), 'school-backup-' + today() + '.db'),
      filters: [{ name: 'ব্যাকআপ ফাইল', extensions: ['db'] }]
    });
    if (picked.canceled) return null;
    if (path.resolve(picked.filePath) === path.resolve(dbFile)) {
      return 'এই ফাইলে ব্যাকআপ রাখা যাবে না।';
    }
    try {
      db.backup(picked.filePath);
      return 'ব্যাকআপ রাখা হয়েছে: ' + picked.filePath;
    } catch (error) {
      return 'ব্যাকআপ হয়নি: ' + error.message;
    }
  });

  ipcMain.handle('backup:restore', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const picked = await dialog.showOpenDialog(win, {
      defaultPath: backupDir,
      properties: ['openFile'],
      filters: [{ name: 'ব্যাকআপ ফাইল', extensions: ['db'] }]
    });
    if (picked.canceled) return null;
    const source = picked.filePaths[0];
    if (path.resolve(source) === path.resolve(dbFile) || !isBackup(source)) {
      return 'এটি সঠিক ব্যাকআপ ফাইল নয়।';
    }
    const answer = await dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['না', 'হ্যাঁ, ফিরিয়ে আনুন'],
      defaultId: 0,
      cancelId: 0,
      message: 'বর্তমান সব তথ্য এই ব্যাকআপের তথ্য দিয়ে বদলে যাবে। চালিয়ে যাবেন?'
    });
    if (answer.response !== 1) return null;
    try {
      // বদলানোর আগে বর্তমান তথ্যের একটি কপি রাখা হয়
      fs.mkdirSync(backupDir, { recursive: true });
      db.backup(path.join(backupDir, 'before-restore-' + Date.now() + '.db'));
      db.close();
      try {
        fs.copyFileSync(source, dbFile);
      } finally {
        db = openDatabase(dbFile);
      }
      win.reload();
      return null;
    } catch (error) {
      return 'ফিরিয়ে আনা যায়নি: ' + error.message;
    }
  });

  ipcMain.handle('students:list', (event, filter) => db.list(filter));
  ipcMain.handle('students:save', (event, student) => db.save(student));
  ipcMain.handle('students:delete', async (event, id, name) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const answer = await dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['না', 'হ্যাঁ, মুছুন'],
      defaultId: 0,
      cancelId: 0,
      message: name + ' এর তথ্য মুছে ফেলবেন?'
    });
    if (answer.response !== 1) return false;
    db.remove(id);
    return true;
  });

  ipcMain.handle('student:photo', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const picked = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: [{ name: 'ছবি', extensions: ['png', 'jpg', 'jpeg'] }]
    });
    if (picked.canceled) return null;
    const image = nativeImage.createFromPath(picked.filePaths[0]);
    if (image.isEmpty()) return { error: 'ছবিটি পড়া যায়নি।' };
    // ডাটাবেস ছোট রাখতে ছবির প্রস্থ কমানো হয়
    const small = image.getSize().width > 300 ? image.resize({ width: 300 }) : image;
    return { data: 'data:image/jpeg;base64,' + small.toJPEG(80).toString('base64') };
  });
  ipcMain.handle('school:get', () => db.getSchool());
  ipcMain.handle('school:save', (event, school) => db.saveSchool(school));
  ipcMain.handle('school:logo', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const picked = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: [{ name: 'ছবি', extensions: ['png', 'jpg', 'jpeg'] }]
    });
    if (picked.canceled) return null;
    const file = picked.filePaths[0];
    if (fs.statSync(file).size > 500 * 1024) {
      return { error: 'লোগোর ফাইল ৫০০ KB-এর কম হতে হবে।' };
    }
    const type = path.extname(file).toLowerCase() === '.png' ? 'png' : 'jpeg';
    return { data: 'data:image/' + type + ';base64,' + fs.readFileSync(file).toString('base64') };
  });

  for (const name of ['subjects', 'addSubject', 'addScience', 'sheet', 'saveMarks', 'result', 'promoteList', 'promote']) {
    ipcMain.handle('exam:' + name, (event, data) => db.exam[name](data));
  }
  ipcMain.handle('exam:removeSubject', async (event, id, name) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const answer = await dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['না', 'হ্যাঁ, মুছুন'],
      defaultId: 0,
      cancelId: 0,
      message: name + ' বিষয় ও এর সব নম্বর মুছে ফেলবেন?'
    });
    if (answer.response !== 1) return false;
    db.exam.removeSubject(id);
    return true;
  });

  const win = new BrowserWindow({
    width: 1200,
    height: 750,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile('index.html');
});

app.on('window-all-closed', () => app.quit());
