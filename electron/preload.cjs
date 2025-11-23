// Add secure bridging later if needed
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Existing note operations
  loadNotes: () => ipcRenderer.invoke('load-notes'),
  saveNotes: (data) => ipcRenderer.invoke('save-notes', data),
  
  // Export operations
  exportToPDF: (note) => ipcRenderer.invoke('export-pdf', note),
  exportToWord: (note) => ipcRenderer.invoke('export-word', note),
  exportToPages: (note) => ipcRenderer.invoke('export-pages', note)
});