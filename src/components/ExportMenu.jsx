import React, { useState } from 'react';

const ExportMenu = ({ note, onClose }) => {
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);

  const handleExport = async (format) => {
    if (!note || !note.id) {
      setExportStatus({ type: 'error', message: 'Please select a note to export' });
      return;
    }

    setExporting(true);
    setExportStatus(null);

    try {
      let result;
      
      if (window.electronAPI) {
        // Electron environment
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
            throw new Error('Unknown export format');
        }

        if (result.success) {
          setExportStatus({ 
            type: 'success', 
            message: `Successfully exported to ${format.toUpperCase()}` 
          });
          setTimeout(() => {
            onClose();
          }, 2000);
        } else if (!result.canceled) {
          setExportStatus({ 
            type: 'error', 
            message: result.error || 'Export failed' 
          });
        }
      } else {
        // Browser environment - download as text file
        const blob = new Blob([`${note.title}\n\n${note.content}`], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${note.title || 'Untitled'}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setExportStatus({ 
          type: 'info', 
          message: 'Full export features require the desktop app. Downloaded as text file.' 
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      setExportStatus({ 
        type: 'error', 
        message: error.message || 'An error occurred during export' 
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-96 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Export Note</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {note && (
            <p className="text-sm text-gray-500 mt-1">
              {note.title || 'Untitled Note'}
            </p>
          )}
        </div>

        {/* Export Options */}
        <div className="px-6 py-4">
          <div className="space-y-3">
            <button
              onClick={() => handleExport('pdf')}
              disabled={exporting}
              className="w-full flex items-center px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-6 h-6 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z"/>
                <path d="M6 7h8v2H6V7zm0 4h8v2H6v-2z"/>
              </svg>
              <div>
                <div className="font-medium text-gray-900">Export as PDF</div>
                <div className="text-xs text-gray-500">Portable Document Format</div>
              </div>
            </button>

            <button
              onClick={() => handleExport('word')}
              disabled={exporting}
              className="w-full flex items-center px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-6 h-6 text-blue-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z"/>
                <path d="M6 8l2 5h1l2-5h-1l-1.5 3.5L7 8H6z"/>
              </svg>
              <div>
                <div className="font-medium text-gray-900">Export as Word</div>
                <div className="text-xs text-gray-500">Microsoft Word (.docx)</div>
              </div>
            </button>

            <button
              onClick={() => handleExport('pages')}
              disabled={exporting}
              className="w-full flex items-center px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-6 h-6 text-orange-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5z"/>
                <path d="M6 7h8v1H6V7zm0 3h8v1H6v-1zm0 3h5v1H6v-1z"/>
              </svg>
              <div>
                <div className="font-medium text-gray-900">Export for Pages</div>
                <div className="text-xs text-gray-500">Apple Pages compatible</div>
              </div>
            </button>
          </div>

          {/* Status Message */}
          {exportStatus && (
            <div className={`mt-4 p-3 rounded-lg ${
              exportStatus.type === 'success' ? 'bg-green-50 text-green-800' :
              exportStatus.type === 'error' ? 'bg-red-50 text-red-800' :
              'bg-blue-50 text-blue-800'
            }`}>
              <div className="flex items-center">
                {exportStatus.type === 'success' && (
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
                {exportStatus.type === 'error' && (
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                )}
                <span className="text-sm">{exportStatus.message}</span>
              </div>
            </div>
          )}

          {exporting && (
            <div className="mt-4 flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="ml-2 text-gray-600">Exporting...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExportMenu;