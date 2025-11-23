import React, { useState } from "react";
import { 
  Folder, 
  ChevronRight, 
  ChevronDown, 
  FileText, 
  Plus, 
  Search,
  Trash2,
  FolderPlus
} from "lucide-react";
import { ContextMenu } from './Contextmenu';


// ------------------------------
// NOTE ITEM COMPONENT
// ------------------------------
function NoteItem({ note, isSelected, onClick, onDelete, onContextMenu }) {
  const [isHovered, setIsHovered] = useState(false);
  
  // Strip HTML tags from title for display
  const getPlainTextTitle = (htmlTitle) => {
    const temp = document.createElement('div');
    temp.innerHTML = htmlTitle || 'Untitled';
    return temp.textContent || temp.innerText || 'Untitled';
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onContextMenu(e, note);
  };

  return (
    <div 
      style={{ display: 'flex', alignItems: 'center', marginBottom: '2px' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        onClick={onClick}
        onContextMenu={handleContextMenu}
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: 1,
          padding: '6px 12px',
          backgroundColor: isSelected ? '#dbeafe' : 'transparent',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          textAlign: 'left',
          color: isSelected ? '#1e3a8a' : '#334155',
          transition: 'background-color 0.15s',
          overflow: 'hidden'
        }}
        onMouseEnter={(e) => {
          if (!isSelected) e.currentTarget.style.backgroundColor = 'white';
        }}
        onMouseLeave={(e) => {
          if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        <FileText size={14} style={{ marginRight: '8px', flexShrink: 0 }} />
        <span style={{ 
          overflow: 'hidden', 
          textOverflow: 'ellipsis', 
          whiteSpace: 'nowrap' 
        }}>
          {getPlainTextTitle(note.title)}
        </span>
      </button>
      
      <button
        onClick={onDelete}
        style={{
          padding: '4px',
          marginRight: '4px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.15s, background-color 0.15s'
        }}
        title="Delete Note"
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <Trash2 size={12} color="#ef4444" />
      </button>
    </div>
  );
}

// ------------------------------
// FOLDER ITEM COMPONENT
// ------------------------------
function FolderItem({ 
  folder, 
  isOpen, 
  toggleFolder, 
  selectedNote, 
  setSelectedNote,
  onAddNote,
  onDeleteFolder,
  onDeleteNote,
  onContextMenu,
  canDelete
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div style={{ marginBottom: '4px' }}>
      <div 
        style={{ display: 'flex', alignItems: 'center' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          onClick={() => toggleFolder(folder.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            flex: 1,
            padding: '6px 8px',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            textAlign: 'left',
            transition: 'background-color 0.15s',
            outline: 'none',
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'white'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          {isOpen ? (
            <ChevronDown size={14} color="#64748b" style={{ marginRight: '6px' }} />
          ) : (
            <ChevronRight size={14} color="#64748b" style={{ marginRight: '6px' }} />
          )}
          <Folder size={14} color="#3b82f6" style={{ marginRight: '8px' }} />
          <span style={{ color: '#334155', fontWeight: '500', flex: 1 }}>{folder.name}</span>
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>{folder.notes.length}</span>
        </button>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '4px', 
          marginRight: '4px',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.15s'
        }}>
          <button
            onClick={() => onAddNote(folder.id)}
            style={{
              padding: '4px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
            title="New Note"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Plus size={14} color="#64748b" />
          </button>
          {canDelete && (
            <button
              onClick={() => onDeleteFolder(folder.id)}
              style={{
                padding: '4px',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Delete Folder"
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <Trash2 size={14} color="#ef4444" />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div style={{ marginLeft: '20px', marginTop: '2px' }}>
          {folder.notes.length === 0 ? (
            <div style={{
              padding: '8px 12px',
              fontSize: '12px',
              color: '#94a3b8',
              fontStyle: 'italic'
            }}>
              No notes yet
            </div>
          ) : (
            folder.notes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                isSelected={selectedNote?.id === note.id}
                onClick={() => setSelectedNote(note)}
                onDelete={() => onDeleteNote(folder.id, note.id)}
                onContextMenu={onContextMenu}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ------------------------------
// FOLDERS SIDEBAR COMPONENT
// ------------------------------
export function Folders({ 
  folders, 
  openFolders, 
  toggleFolder, 
  setSelectedNote, 
  selectedNote,
  onAddFolder,
  onDeleteFolder,
  onAddNote,
  onDeleteNote,
  onExport
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [contextMenu, setContextMenu] = useState(null);
 

  const filteredFolders = folders.map(folder => ({
    ...folder,
    notes: folder.notes.filter(note => {
      const titleMatch = note.title.toLowerCase().includes(searchTerm.toLowerCase());
      const contentMatch = note.content.toLowerCase().includes(searchTerm.toLowerCase());
      return titleMatch || contentMatch;
    })
  })).filter(folder => 
    folder.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    folder.notes.length > 0
  );

  const handleContextMenu = (e, note) => {
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      note: note
    });
  };

  const handleExport = async (format) => {
    if (contextMenu && contextMenu.note) {
      await onExport(contextMenu.note, format);
    }
    setContextMenu(null);
  };


  return (
    <div style={{
      width: '260px',
      borderRight: '1px solid #e2e8f0',
      backgroundColor: '#f8fafc',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid #e2e8f0',
        backgroundColor: 'white'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1e293b',
            margin: 0
          }}>Folders</h2>
          <button
            onClick={onAddFolder}
            style={{
              padding: '6px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="New Folder"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <FolderPlus size={16} color="#64748b" />
          </button>
        </div>
        
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{
            position: 'absolute',
            left: '12px',
            top: '10px',
            color: '#94a3b8'
          }} />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              paddingLeft: '36px',
              paddingRight: '12px',
              paddingTop: '8px',
              paddingBottom: '8px',
              fontSize: '14px',
              backgroundColor: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              outline: 'none',
              fontFamily: 'inherit'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#3b82f6';
              e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>
      </div>

      {/* Folders List */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '8px'
      }}>
        {filteredFolders.map((folder) => (
          <FolderItem
            key={folder.id}
            folder={folder}
            isOpen={openFolders[folder.id]}
            toggleFolder={toggleFolder}
            selectedNote={selectedNote}
            setSelectedNote={setSelectedNote}
            onAddNote={onAddNote}
            onDeleteFolder={onDeleteFolder}
            onDeleteNote={onDeleteNote}
            onContextMenu={handleContextMenu}
            canDelete={folders.length > 1}
          />
        ))}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onExportPDF={() => handleExport('pdf')}
          onExportWord={() => handleExport('word')}
          onExportPages={() => handleExport('pages')}
        />
      )}
    </div>
  );
}