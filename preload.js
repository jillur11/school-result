const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  backupFolder: () => ipcRenderer.invoke('backup:folder'),
  saveBackup: () => ipcRenderer.invoke('backup:save'),
  restoreBackup: () => ipcRenderer.invoke('backup:restore'),
  subjects: (data) => ipcRenderer.invoke('exam:subjects', data),
  addSubject: (data) => ipcRenderer.invoke('exam:addSubject', data),
  addScience: (cls) => ipcRenderer.invoke('exam:addScience', cls),
  removeSubject: (id, name) => ipcRenderer.invoke('exam:removeSubject', id, name),
  sheet: (data) => ipcRenderer.invoke('exam:sheet', data),
  saveMarks: (data) => ipcRenderer.invoke('exam:saveMarks', data),
  result: (data) => ipcRenderer.invoke('exam:result', data),
  pickPhoto: () => ipcRenderer.invoke('student:photo'),
  promoteList: (data) => ipcRenderer.invoke('exam:promoteList', data),
  promote: (data) => ipcRenderer.invoke('exam:promote', data),
  getSchool: () => ipcRenderer.invoke('school:get'),
  saveSchool: (school) => ipcRenderer.invoke('school:save', school),
  pickLogo: () => ipcRenderer.invoke('school:logo'),
  list: (filter) => ipcRenderer.invoke('students:list', filter),
  save: (student) => ipcRenderer.invoke('students:save', student),
  remove: (id, name) => ipcRenderer.invoke('students:delete', id, name)
});
