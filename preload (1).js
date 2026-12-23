const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  list: (filter) => ipcRenderer.invoke('students:list', filter),
  save: (student) => ipcRenderer.invoke('students:save', student),
  remove: (id, name) => ipcRenderer.invoke('students:delete', id, name)
});
