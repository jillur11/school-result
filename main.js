const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const openDatabase = require('./db');

app.whenReady().then(() => {
  const db = openDatabase(path.join(app.getPath('userData'), 'school.db'));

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

  const win = new BrowserWindow({
    width: 1200,
    height: 750,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile('index.html');
});

app.on('window-all-closed', () => app.quit());
