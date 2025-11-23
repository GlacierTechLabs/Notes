import React, { useEffect } from 'react';
import { Download, FileText, File } from 'lucide-react';

export function ContextMenu({ x, y, onClose, onExportPDF, onExportWord, onExportPages }) {
  useEffect(() => {
    // Close menu when clicking outside
    const handleClick = () => onClose();
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [onClose]);

  return (
    <div
      style={{
        position: 'fixed',
        left: `${x}px`,
        top: `${y}px`,
        backgroundColor: 'white',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        padding: '4px',
        minWidth: '180px',
        zIndex: 1000,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={onExportPDF}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          padding: '8px 12px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          color: '#334155',
          textAlign: 'left',
          transition: 'background-color 0.15s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <File size={16} color="#ef4444" style={{ marginRight: '10px' }} />
        Export as PDF
      </button>

      <button
        onClick={onExportWord}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          padding: '8px 12px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          color: '#334155',
          textAlign: 'left',
          transition: 'background-color 0.15s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <FileText size={16} color="#2563eb" style={{ marginRight: '10px' }} />
        Export as Word
      </button>

      <button
        onClick={onExportPages}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          padding: '8px 12px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          color: '#334155',
          textAlign: 'left',
          transition: 'background-color 0.15s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        <Download size={16} color="#f97316" style={{ marginRight: '10px' }} />
        Export for Pages
      </button>
    </div>
  );
}