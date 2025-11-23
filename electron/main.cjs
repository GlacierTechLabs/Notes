const { app, BrowserWindow, ipcMain, dialog, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const { exportToPDF, exportToWord, exportToPages } = require('./exportUtils.cjs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    },
    backgroundColor: '#ffffff'
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Handle window being hidden vs closed
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });
}

app.whenReady().then(() => {
  createWindow();

  // Register global shortcut: Ctrl+Shift+N (Cmd+Shift+N on Mac)
  const ret = globalShortcut.register('CommandOrControl+Shift+N', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        // If window is visible, hide it
        mainWindow.hide();
      } else {
        // If window is hidden, show and focus it
        mainWindow.show();
        mainWindow.focus();
      }
    } else {
      // If window doesn't exist, create it
      createWindow();
    }
  });

  if (!ret) {
    console.log('Global shortcut registration failed');
  } else {
    console.log('✅ Global shortcut registered: Ctrl+Shift+N (Cmd+Shift+N on Mac)');
  }

  // Check if shortcut is registered
  console.log('Is registered:', globalShortcut.isRegistered('CommandOrControl+Shift+N'));
});

app.on('window-all-closed', () => {
  // On macOS, keep app running even when window is closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  } else if (mainWindow) {
    mainWindow.show();
  }
});

// Clean up shortcuts when app quits
app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

// Set app to quit properly
app.on('before-quit', () => {
  app.isQuitting = true;
});

// Data file path
const userDataPath = app.getPath('userData');
const notesFilePath = path.join(userDataPath, 'notes.json');

// Load notes
ipcMain.handle('load-notes', async () => {
  try {
    if (fs.existsSync(notesFilePath)) {
      const data = fs.readFileSync(notesFilePath, 'utf8');
      return JSON.parse(data);
    }
    return { folders: [], notes: [] };
  } catch (error) {
    console.error('Error loading notes:', error);
    return { folders: [], notes: [] };
  }
});

// Save notes
ipcMain.handle('save-notes', async (event, data) => {
  try {
    fs.writeFileSync(notesFilePath, JSON.stringify(data, null, 2));
    return { success: true };
  } catch (error) {
    console.error('Error saving notes:', error);
    return { success: false, error: error.message };
  }
});

// Export note to PDF (using print-to-PDF for exact replica)
ipcMain.handle('export-pdf', async (event, note) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Export Note as PDF',
      defaultPath: `${note.title || 'Untitled'}.pdf`,
      filters: [
        { name: 'PDF Files', extensions: ['pdf'] }
      ]
    });

    if (result.canceled || !result.filePath) {
      return { success: false, canceled: true };
    }

    await exportToPDF(note, result.filePath, mainWindow);
    return { success: true, filePath: result.filePath };
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    return { success: false, error: error.message };
  }
});

// Export note to Word
ipcMain.handle('export-word', async (event, note) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Export Note as Word Document',
      defaultPath: `${note.title || 'Untitled'}.docx`,
      filters: [
        { name: 'Word Documents', extensions: ['docx'] }
      ]
    });

    if (result.canceled || !result.filePath) {
      return { success: false, canceled: true };
    }

    await exportToWord(note, result.filePath);
    return { success: true, filePath: result.filePath };
  } catch (error) {
    console.error('Error exporting to Word:', error);
    return { success: false, error: error.message };
  }
});

// Export note to Pages
ipcMain.handle('export-pages', async (event, note) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Export Note for Pages',
      defaultPath: `${note.title || 'Untitled'}.docx`,
      filters: [
        { name: 'Pages-Compatible Document', extensions: ['docx'] }
      ]
    });

    if (result.canceled || !result.filePath) {
      return { success: false, canceled: true };
    }

    await exportToPages(note, result.filePath);
    return { success: true, filePath: result.filePath };
  } catch (error) {
    console.error('Error exporting for Pages:', error);
    return { success: false, error: error.message };
  }
});
