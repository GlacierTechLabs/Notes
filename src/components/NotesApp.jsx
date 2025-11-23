import React, { useState, useEffect } from "react";
import { Folders } from "./folders";
import { NoteEditor } from "./NoteEditor";
import { AddFolderModal } from "./AddFolderModal";

const handleExport = async (note, format) => {
  if (!note || !note.id) {
    console.error('No note selected');
    return;
  }

  console.log('Exporting note:', note.title, 'as', format);

  try {
    if (window.electronAPI) {
      // Electron environment
      let result;
      
      switch (format) {
        case 'pdf':
          result = await window.electronAPI.exportToPDF(note);
          break;
        case 'word':
          result = await window.electronAPI.exportToWord(note);
          break;
        case 'pages':
          result = await window.electronAPI.exportToPages(note);
          break;
        default:
          console.error('Unknown format:', format);
          return;
      }

      if (result.success) {
        console.log('✅ Export successful!');
        // Optionally show a success toast/notification
      } else if (!result.canceled) {
        console.error('❌ Export failed:', result.error);
        // Optionally show an error toast/notification
      }
    } else {
      // Browser fallback
      console.log('Browser mode - downloading as text');
      const blob = new Blob([`${note.title}\n\n${note.content}`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${note.title || 'Untitled'}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Export error:', error);
    // Optionally show an error toast/notification
  }
};

export default function NotesApp() {
  const [openFolders, setOpenFolders] = useState({ work: true });
  const [selectedNote, setSelectedNote] = useState(null);
  const [folders, setFolders] = useState([]);
  const [notes, setNotes] = useState([]);
    const [showAddFolderModal, setShowAddFolderModal] = useState(false);
  
  useEffect(() => {
    if (selectedNote) {
      // Remove focus from any focused buttons
      const activeElement = document.activeElement;
      if (activeElement && activeElement.tagName === 'BUTTON') {
        activeElement.blur();
      }
    }
  }, [selectedNote]);
  
  useEffect(() => {
    const loadData = async () => {
      if (window.electronAPI) {
        const data = await window.electronAPI.loadNotes();
        setFolders(data.folders || []);
        setNotes(data.notes || []);
      }
    };
    
    loadData();
  }, []);
  
  // AUTO-SAVE: Save whenever folders or notes change
  useEffect(() => {
    if (window.electronAPI && (folders.length > 0 || notes.length > 0)) {
      const saveData = async () => {
        const result = await window.electronAPI.saveNotes({
          folders: folders,
          notes: notes
        });
        
        if (result.success) {
          console.log('✅ Notes saved automatically');
        } else {
          console.error('❌ Failed to save notes:', result.error);
        }
      };
      
      // Debounce to avoid saving too frequently
      const timeoutId = setTimeout(saveData, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [folders, notes]);

  // Find the active folder (folder containing the selected note, or first open folder)
  const getActiveFolderId = () => {
    if (selectedNote) {
      // Find which folder contains the selected note
      const folder = folders.find(f => f.notes.some(n => n.id === selectedNote.id));
      if (folder) return folder.id;
    }
    
    // Return first open folder
    const openFolderId = Object.keys(openFolders).find(id => openFolders[id]);
    if (openFolderId) return openFolderId;
    
    // Return first folder if none are open
    return folders[0]?.id;
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Cmd+N or Ctrl+N to create new note
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        const activeFolderId = getActiveFolderId();
        if (activeFolderId) {
          addNote(activeFolderId);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [folders, selectedNote, openFolders]);

  const toggleFolder = (id) => {
    setOpenFolders((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateNote = (updated) => {
    setSelectedNote(updated);
    setFolders((prev) =>
      prev.map((folder) => ({
        ...folder,
        notes: folder.notes.map((note) => (note.id === updated.id ? updated : note)),
      }))
    );
  };

 const addFolder = () => {
  setShowAddFolderModal(true);
};

const createFolder = (folderName) => {
  const newFolder = {
    id: `folder_${Date.now()}`,
    name: folderName,
    notes: [],
  };
  setFolders((prev) => [...prev, newFolder]);
  setOpenFolders((prev) => ({ ...prev, [newFolder.id]: true }));
};


  const deleteFolder = (folderId) => {
    const folder = folders.find(f => f.id === folderId);
    if (folder.notes.length > 0) {
      if (!confirm(`Delete "${folder.name}" and all its notes?`)) return;
    }
    
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    if (selectedNote && folder.notes.some(n => n.id === selectedNote.id)) {
      setSelectedNote(null);
    }
  };

  const addNote = (folderId) => {
    const newNote = {
      id: `note_${Date.now()}`,
      title: "",
      content: '<div data-block-type="body" style="font-size: 16px; color: rgb(51, 65, 85); margin-bottom: 4px; line-height: 1.6; position: relative;"><br></div>',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? { ...folder, notes: [newNote, ...folder.notes] }
          : folder
      )
    );
    
    setSelectedNote(newNote);
    setOpenFolders((prev) => ({ ...prev, [folderId]: true }));
  };

  const deleteNote = (folderId, noteId) => {
    if (!confirm("Delete this note?")) return;
    
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? { ...folder, notes: folder.notes.filter((n) => n.id !== noteId) }
          : folder
      )
    );
    
    if (selectedNote?.id === noteId) {
      setSelectedNote(null);
    }
  };

  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      backgroundColor: '#f1f5f9',
      color: '#1e293b',
      overflow: 'hidden'
    }}>
      <Folders
        folders={folders}
        openFolders={openFolders}
        toggleFolder={toggleFolder}
        setSelectedNote={setSelectedNote}
        selectedNote={selectedNote}
        onAddFolder={addFolder}
        onDeleteFolder={deleteFolder}
        onAddNote={addNote}
        onDeleteNote={deleteNote}
        onExport={handleExport}
      />

      <NoteEditor note={selectedNote} updateNote={updateNote} />
      
      {showAddFolderModal && (
        <AddFolderModal
            onClose={() => setShowAddFolderModal(false)}
            onAdd={createFolder}
        />
        )}
    </div>
  );
}