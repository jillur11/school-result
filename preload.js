const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getSchool: () => ipcRenderer.invoke('school:get'),
  saveSchool: (school) => ipcRenderer.invoke('school:save', school),
  pickLogo: () => ipcRenderer.invoke('school:logo'),
  list: (filter) => ipcRenderer.invoke('students:list', filter),
  save: (student) => ipcRenderer.invoke('students:save', student),
  remove: (id, name) => ipcRenderer.invoke('students:delete', id, name)
});
