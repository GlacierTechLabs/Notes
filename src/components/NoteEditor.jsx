import React, { useState, useEffect, useRef } from "react";
import { 
  FileText,
  Type,
  Heading1,
  Heading2,
  Code,
  List,
  ListOrdered,
  Quote,
  Bold,
  Italic,
  Underline,
  Table
} from "lucide-react";

import { FormattingToolbar } from "./FormattingToolbar";

// ------------------------------
// RICH TEXT EDITOR COMPONENT
// ------------------------------
export function NoteEditor({ note, updateNote, onNewNote }) {
  const titleRef = useRef(null);
  const editorRef = useRef(null);
  const [isTitleFocused, setIsTitleFocused] = useState(false);

  useEffect(() => {
    if (note && titleRef.current) {
      if (titleRef.current.innerHTML !== note.title) {
        titleRef.current.innerHTML = note.title || '';
      }
      if (!note.title) {
        titleRef.current.focus();
      }
    }
  }, [note?.id]);

  useEffect(() => {
    if (note && editorRef.current) {
      // Set initial content
      if (editorRef.current.innerHTML !== note.content) {
        editorRef.current.innerHTML = note.content || '';
      }
    }
  }, [note?.id]);

  if (!note) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <FileText size={64} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: '#94a3b8', fontSize: '18px', margin: '0 0 16px 0' }}>Select a note to begin</p>
          <div style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: '1.6', textAlign: 'left' }}>
            <div style={{ marginBottom: '8px', fontWeight: '600' }}>Inline Formatting:</div>
            <div>⌘B - Bold • ⌘I - Italic • ⌘U - Underline</div>
            <div style={{ marginTop: '12px', marginBottom: '8px', fontWeight: '600' }}>Block Styles:</div>
            <div>⇧⌘B - Body • ⌥⌘1 - Title • ⌥⌘2 - Heading</div>
            <div>⌥⌘3 - Subheading • ⌥⌘M - Monospace</div>
            <div>⌥⌘7 - Numbered • ⌥⌘8 - Bulleted • ⌥⌘9 - Quote</div>
            <div style={{ marginTop: '12px', marginBottom: '8px', fontWeight: '600' }}>Insert:</div>
            <div>⌥⌘T - Table • ⌘V - Paste Image (with border)</div>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp || Date.now());
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const updateNumberedListNumbers = (startBlock, newBlock) => {
    // Update all numbered list items after the new block
    let nextBlock = newBlock.nextSibling;
    let listNumber = (parseInt(newBlock.getAttribute('data-list-number')) || 1) + 1;
    
    while (nextBlock) {
      if (nextBlock.nodeType === 1 && nextBlock.getAttribute('data-block-type') === 'numbered') {
        nextBlock.setAttribute('data-list-number', listNumber);
        listNumber++;
      } else if (nextBlock.nodeType === 1 && nextBlock.getAttribute('data-block-type') !== 'numbered') {
        break;
      }
      nextBlock = nextBlock.nextSibling;
    }
  };

  const createTable = (rows = 3, cols = 3) => {
    const tableContainer = document.createElement('div');
    tableContainer.setAttribute('data-block-type', 'table');
    tableContainer.style.marginTop = '12px';
    tableContainer.style.marginBottom = '12px';
    tableContainer.style.overflowX = 'auto';
    tableContainer.style.position = 'relative';
    tableContainer.style.contentEditable = 'false';
    
    const table = document.createElement('table');
    table.style.borderCollapse = 'collapse';
    table.style.width = '100%';
    table.style.border = '1px solid #e2e8f0';
    table.contentEditable = 'false';
    
    // Create context menu
    const createContextMenu = (cell, x, y) => {
      const menu = document.createElement('div');
      menu.style.position = 'fixed';
      menu.style.backgroundColor = 'white';
      menu.style.border = '1px solid #e2e8f0';
      menu.style.borderRadius = '6px';
      menu.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
      menu.style.padding = '4px';
      menu.style.zIndex = '10000';
      menu.style.minWidth = '180px';
      menu.style.maxHeight = '400px';
      menu.style.overflowY = 'auto';
      
      const menuItems = [
        { label: 'Insert Row Above', action: () => {
          const currentRow = cell.parentElement;
          const newRow = document.createElement('tr');
          const colCount = currentRow.cells.length;
          for (let i = 0; i < colCount; i++) {
            const newCell = document.createElement('td');
            setupCell(newCell, false);
            newRow.appendChild(newCell);
          }
          currentRow.parentElement.insertBefore(newRow, currentRow);
          handleInput();
        }},
        { label: 'Insert Row Below', action: () => {
          const currentRow = cell.parentElement;
          const newRow = document.createElement('tr');
          const colCount = currentRow.cells.length;
          for (let i = 0; i < colCount; i++) {
            const newCell = document.createElement('td');
            setupCell(newCell, false);
            newRow.appendChild(newCell);
          }
          if (currentRow.nextSibling) {
            currentRow.parentElement.insertBefore(newRow, currentRow.nextSibling);
          } else {
            currentRow.parentElement.appendChild(newRow);
          }
          handleInput();
        }},
        { label: 'Insert Column Left', action: () => {
          const currentRow = cell.parentElement;
          const cellIndex = Array.from(currentRow.children).indexOf(cell);
          Array.from(table.rows).forEach((row, rowIndex) => {
            const newCell = rowIndex === 0 ? document.createElement('th') : document.createElement('td');
            setupCell(newCell, rowIndex === 0);
            if (rowIndex === 0) {
              newCell.textContent = `Column ${cellIndex + 1}`;
              // Renumber columns after
              for (let i = cellIndex; i < row.cells.length; i++) {
                row.cells[i].textContent = `Column ${i + 2}`;
              }
            }
            row.insertBefore(newCell, row.cells[cellIndex]);
          });
          handleInput();
        }},
        { label: 'Insert Column Right', action: () => {
          const currentRow = cell.parentElement;
          const cellIndex = Array.from(currentRow.children).indexOf(cell);
          Array.from(table.rows).forEach((row, rowIndex) => {
            const newCell = rowIndex === 0 ? document.createElement('th') : document.createElement('td');
            setupCell(newCell, rowIndex === 0);
            if (rowIndex === 0) {
              newCell.textContent = `Column ${cellIndex + 2}`;
            }
            if (cellIndex + 1 < row.cells.length) {
              row.insertBefore(newCell, row.cells[cellIndex + 1]);
            } else {
              row.appendChild(newCell);
            }
          });
          handleInput();
        }},
        { label: '—', divider: true },
        { label: 'Delete Row', danger: true, action: () => {
          if (table.rows.length > 2) {
            cell.parentElement.remove();
            handleInput();
          }
        }},
        { label: 'Delete Column', danger: true, action: () => {
          const currentRow = cell.parentElement;
          const cellIndex = Array.from(currentRow.children).indexOf(cell);
          if (table.rows[0].cells.length > 1) {
            Array.from(table.rows).forEach(row => {
              row.deleteCell(cellIndex);
            });
            handleInput();
          }
        }},
      ];
      
      menuItems.forEach(item => {
        if (item.divider) {
          const divider = document.createElement('div');
          divider.style.height = '1px';
          divider.style.backgroundColor = '#e2e8f0';
          divider.style.margin = '4px 0';
          menu.appendChild(divider);
        } else {
          const menuItem = document.createElement('div');
          menuItem.textContent = item.label;
          menuItem.style.padding = '6px 12px';
          menuItem.style.cursor = 'pointer';
          menuItem.style.borderRadius = '4px';
          menuItem.style.fontSize = '14px';
          menuItem.style.color = item.danger ? '#ef4444' : '#334155';
          menuItem.style.transition = 'background-color 0.15s';
          
          menuItem.onmouseenter = () => {
            menuItem.style.backgroundColor = item.danger ? '#fee2e2' : '#f1f5f9';
          };
          menuItem.onmouseleave = () => {
            menuItem.style.backgroundColor = 'transparent';
          };
          menuItem.onclick = () => {
            item.action();
            menu.remove();
          };
          
          menu.appendChild(menuItem);
        }
      });
      
      // Position menu and adjust if it goes off screen
      document.body.appendChild(menu);
      
      // Calculate position
      let left = x;
      let top = y;
      
      // Get menu dimensions
      const menuRect = menu.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Adjust horizontal position if menu goes off right edge
      if (left + menuRect.width > viewportWidth) {
        left = viewportWidth - menuRect.width - 10;
      }
      
      // Adjust vertical position if menu goes off bottom edge
      if (top + menuRect.height > viewportHeight) {
        top = viewportHeight - menuRect.height - 10;
      }
      
      // Ensure menu doesn't go off top or left edges
      left = Math.max(10, left);
      top = Math.max(10, top);
      
      menu.style.left = left + 'px';
      menu.style.top = top + 'px';
      
      return menu;
    };
    
    const setupCell = (cell, isHeader) => {
      cell.contentEditable = 'true';
      cell.style.border = '1px solid #e2e8f0';
      cell.style.padding = '8px 12px';
      cell.style.textAlign = 'left';
      cell.style.minWidth = '100px';
      cell.style.position = 'relative';
      
      if (isHeader) {
        cell.style.backgroundColor = '#f8fafc';
        cell.style.fontWeight = '600';
      } else {
        cell.innerHTML = '<br>';
      }
      
      // Context menu
      cell.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        // Remove any existing context menus
        document.querySelectorAll('.table-context-menu').forEach(m => m.remove());
        
        const menu = createContextMenu(cell, e.clientX, e.clientY);
        menu.className = 'table-context-menu';
        
        // Close menu on click outside
        const closeMenu = (event) => {
          if (!menu.contains(event.target)) {
            menu.remove();
            document.removeEventListener('click', closeMenu);
            document.removeEventListener('contextmenu', closeMenu);
          }
        };
        setTimeout(() => {
          document.addEventListener('click', closeMenu);
          document.addEventListener('contextmenu', closeMenu);
        }, 0);
      });
      
      // Keyboard navigation
      cell.addEventListener('keydown', (e) => {
        const currentRow = cell.parentElement;
        const rowIndex = Array.from(table.rows).indexOf(currentRow);
        const cellIndex = Array.from(currentRow.children).indexOf(cell);
        
        if (e.key === 'Tab') {
          e.preventDefault();
          e.stopPropagation();
          let nextCell;
          if (e.shiftKey) {
            // Move left
            if (cellIndex > 0) {
              nextCell = currentRow.children[cellIndex - 1];
            } else if (rowIndex > 0) {
              const prevRow = table.rows[rowIndex - 1];
              nextCell = prevRow.children[prevRow.children.length - 1];
            }
          } else {
            // Move right
            if (cellIndex < currentRow.children.length - 1) {
              nextCell = currentRow.children[cellIndex + 1];
            } else if (rowIndex < table.rows.length - 1) {
              const nextRow = table.rows[rowIndex + 1];
              nextCell = nextRow.children[0];
            }
          }
          if (nextCell) {
            nextCell.focus();
            const range = document.createRange();
            range.selectNodeContents(nextCell);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
          }
          return false;
        } else if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          let nextCell;
          if (e.shiftKey) {
            // Move up
            if (rowIndex > 0) {
              nextCell = table.rows[rowIndex - 1].children[cellIndex];
            }
          } else {
            // Move down
            if (rowIndex < table.rows.length - 1) {
              nextCell = table.rows[rowIndex + 1].children[cellIndex];
            }
          }
          if (nextCell) {
            nextCell.focus();
            const range = document.createRange();
            range.selectNodeContents(nextCell);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
          }
          return false;
        }
      });
      
      // Show/hide controls on focus
      cell.addEventListener('focus', () => {
        controls.style.display = 'flex';
      });
    };
    
    for (let i = 0; i < rows; i++) {
      const row = document.createElement('tr');
      
      for (let j = 0; j < cols; j++) {
        const cell = i === 0 ? document.createElement('th') : document.createElement('td');
        setupCell(cell, i === 0);
        
        if (i === 0) {
          cell.textContent = `Column ${j + 1}`;
        }
        
        row.appendChild(cell);
      }
      
      table.appendChild(row);
    }
    
    // Create control buttons
    const controls = document.createElement('div');
    controls.style.display = 'none'; // Hidden by default
    controls.style.gap = '4px';
    controls.style.marginTop = '8px';
    controls.style.flexWrap = 'wrap';
    
    const buttonStyle = {
      padding: '4px 8px',
      fontSize: '12px',
      backgroundColor: '#f1f5f9',
      border: '1px solid #e2e8f0',
      borderRadius: '4px',
      cursor: 'pointer',
      color: '#475569',
      fontWeight: '500'
    };
    
    // Add Row button
    const addRowBtn = document.createElement('button');
    addRowBtn.textContent = '+ Row';
    Object.assign(addRowBtn.style, buttonStyle);
    addRowBtn.onclick = (e) => {
      e.preventDefault();
      const newRow = document.createElement('tr');
      const colCount = table.rows[0].cells.length;
      for (let i = 0; i < colCount; i++) {
        const cell = document.createElement('td');
        setupCell(cell, false);
        newRow.appendChild(cell);
      }
      table.appendChild(newRow);
      handleInput();
    };
    
    // Add Column button
    const addColBtn = document.createElement('button');
    addColBtn.textContent = '+ Column';
    Object.assign(addColBtn.style, buttonStyle);
    addColBtn.onclick = (e) => {
      e.preventDefault();
      Array.from(table.rows).forEach((row, rowIndex) => {
        const cell = rowIndex === 0 ? document.createElement('th') : document.createElement('td');
        setupCell(cell, rowIndex === 0);
        
        if (rowIndex === 0) {
          cell.textContent = `Column ${row.cells.length + 1}`;
        }
        
        row.appendChild(cell);
      });
      handleInput();
    };
    
    // Delete Row button
    const delRowBtn = document.createElement('button');
    delRowBtn.textContent = '− Row';
    Object.assign(delRowBtn.style, buttonStyle, { color: '#ef4444' });
    delRowBtn.onclick = (e) => {
      e.preventDefault();
      if (table.rows.length > 2) {
        table.deleteRow(table.rows.length - 1);
        handleInput();
      }
    };
    
    // Delete Column button
    const delColBtn = document.createElement('button');
    delColBtn.textContent = '− Column';
    Object.assign(delColBtn.style, buttonStyle, { color: '#ef4444' });
    delColBtn.onclick = (e) => {
      e.preventDefault();
      if (table.rows[0].cells.length > 1) {
        Array.from(table.rows).forEach(row => {
          row.deleteCell(row.cells.length - 1);
        });
        handleInput();
      }
    };
    
    // Delete Table button
    const delTableBtn = document.createElement('button');
    delTableBtn.textContent = '✕ Delete Table';
    Object.assign(delTableBtn.style, buttonStyle, { 
      color: '#ef4444', 
      borderColor: '#ef4444',
      marginLeft: 'auto'
    });
    delTableBtn.onclick = (e) => {
      e.preventDefault();
      if (confirm('Delete this table?')) {
        tableContainer.remove();
        handleInput();
      }
    };
    
    controls.appendChild(addRowBtn);
    controls.appendChild(addColBtn);
    controls.appendChild(delRowBtn);
    controls.appendChild(delColBtn);
    controls.appendChild(delTableBtn);
    
    // Hide controls when clicking outside table
    tableContainer.addEventListener('blur', (e) => {
      if (!tableContainer.contains(e.relatedTarget)) {
        controls.style.display = 'none';
      }
    }, true);
    
    tableContainer.appendChild(table);
    tableContainer.appendChild(controls);
    
    // Insert table at cursor position
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(tableContainer);
      
      // Move cursor after the table
      const newRange = document.createRange();
      newRange.setStartAfter(tableContainer);
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);
    }
    
    handleInput();
  };

  const handleInput = () => {
    if (editorRef.current) {
      const content = editorRef.current.innerHTML;
      updateNote({ ...note, content, updatedAt: Date.now() });
    }
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    // Check for images in clipboard
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        e.preventDefault();
        const blob = items[i].getAsFile();
        const reader = new FileReader();
        
        reader.onload = (event) => {
          const img = document.createElement('img');
          img.src = event.target.result;
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
          img.style.border = '1px solid #e2e8f0';
          img.style.borderRadius = '4px';
          img.style.marginTop = '8px';
          img.style.marginBottom = '8px';
          img.style.display = 'block';
          
          // Insert the image at cursor position
          const selection = window.getSelection();
          if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();
            
            // Create a container div for the image
            const container = document.createElement('div');
            container.setAttribute('data-block-type', 'body');
            container.style.marginBottom = '4px';
            container.appendChild(img);
            
            range.insertNode(container);
            
            // Move cursor after the image
            const newRange = document.createRange();
            newRange.setStartAfter(container);
            newRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(newRange);
          }
          
          handleInput();
        };
        
        reader.readAsDataURL(blob);
        return;
      }
    }
  };

  const applyInlineFormat = (command) => {
    document.execCommand(command, false, null);
    editorRef.current?.focus();
  };

  const applyBlockFormat = (formatType) => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    let block = range.commonAncestorContainer;
    
    // Find the block-level element
    while (block && block !== editorRef.current && block.nodeType !== 1) {
      block = block.parentNode;
    }
    
    if (block === editorRef.current) {
      block = range.startContainer;
      while (block && block.parentNode !== editorRef.current) {
        block = block.parentNode;
      }
    }

    if (!block || block === editorRef.current) {
      // Create a new paragraph if we're at the root
      const newBlock = document.createElement('div');
      newBlock.innerHTML = selection.toString() || '<br>';
      applyBlockStyle(newBlock, formatType);
      
      // For numbered lists, set the number
      if (formatType === 'numbered') {
        newBlock.setAttribute('data-list-number', '1');
      }
      
      if (range.startContainer === editorRef.current) {
        editorRef.current.appendChild(newBlock);
      } else {
        range.deleteContents();
        range.insertNode(newBlock);
      }
    } else {
      applyBlockStyle(block, formatType);
      
      // For numbered lists, calculate the proper number based on position
      if (formatType === 'numbered') {
        let listNumber = 1;
        let prevBlock = block.previousSibling;
        
        // Count backwards to find the list number
        while (prevBlock) {
          if (prevBlock.nodeType === 1 && prevBlock.getAttribute('data-block-type') === 'numbered') {
            listNumber = (parseInt(prevBlock.getAttribute('data-list-number')) || 0) + 1;
            break;
          }
          prevBlock = prevBlock.previousSibling;
        }
        
        block.setAttribute('data-list-number', listNumber);
        
        // Update following numbered items
        let nextBlock = block.nextSibling;
        listNumber++;
        while (nextBlock) {
          if (nextBlock.nodeType === 1 && nextBlock.getAttribute('data-block-type') === 'numbered') {
            nextBlock.setAttribute('data-list-number', listNumber);
            listNumber++;
          } else {
            break;
          }
          nextBlock = nextBlock.nextSibling;
        }
      }
    }

    handleInput();
    editorRef.current?.focus();
  };

  const applyBlockStyle = (element, formatType) => {
    // Reset all styles
    element.style.fontSize = '';
    element.style.fontWeight = '';
    element.style.fontFamily = '';
    element.style.backgroundColor = '';
    element.style.padding = '';
    element.style.borderLeft = '';
    element.style.color = '';
    element.style.fontStyle = '';
    element.style.marginTop = '';
    element.style.marginBottom = '';
    element.style.marginLeft = '';
    element.style.lineHeight = '';
    element.style.paddingLeft = '';
    element.style.position = '';
    element.setAttribute('data-block-type', formatType);

    const baseStyle = {
      marginBottom: '4px',
      lineHeight: '1.6',
      position: 'relative'
    };

    switch (formatType) {
      case 'title':
        Object.assign(element.style, baseStyle, {
          fontSize: '32px',
          fontWeight: '700',
          color: '#0f172a',
          lineHeight: '1.2',
          marginTop: '12px',
          marginBottom: '8px'
        });
        break;
      case 'heading':
        Object.assign(element.style, baseStyle, {
          fontSize: '24px',
          fontWeight: '600',
          color: '#1e293b',
          lineHeight: '1.3',
          marginTop: '16px',
          marginBottom: '6px'
        });
        break;
      case 'subheading':
        Object.assign(element.style, baseStyle, {
          fontSize: '20px',
          fontWeight: '600',
          color: '#334155',
          lineHeight: '1.4',
          marginTop: '12px',
          marginBottom: '4px'
        });
        break;
      case 'monospace':
        Object.assign(element.style, baseStyle, {
          fontSize: '15px',
          fontFamily: 'Monaco, "Courier New", monospace',
          backgroundColor: '#f1f5f9',
          padding: '8px 12px',
          borderRadius: '4px',
          color: '#475569'
        });
        break;
      case 'numbered':
        Object.assign(element.style, baseStyle, {
          fontSize: '16px',
          paddingLeft: '30px',
          marginBottom: '2px'
        });
        // Set list number if not already set
        if (!element.hasAttribute('data-list-number')) {
          element.setAttribute('data-list-number', '1');
        }
        break;
      case 'bulleted':
        Object.assign(element.style, baseStyle, {
          fontSize: '16px',
          paddingLeft: '30px',
          marginBottom: '2px'
        });
        break;
      case 'blockquote':
        Object.assign(element.style, baseStyle, {
          fontSize: '16px',
          borderLeft: '4px solid #cbd5e1',
          paddingLeft: '16px',
          color: '#64748b',
          fontStyle: 'italic',
          marginLeft: '4px',
          marginBottom: '8px'
        });
        break;
      default: // body
        Object.assign(element.style, baseStyle, {
          fontSize: '16px',
          color: '#334155'
        });
    }
  };

  const handleFormatClick = (formatId, isInline) => {
    if (isInline) {
      const commandMap = {
        bold: 'bold',
        italic: 'italic',
        underline: 'underline'
      };
      applyInlineFormat(commandMap[formatId]);
    } else if (formatId === 'table') {
      // Check if we're currently in a table
      const selection = window.getSelection();
      let inTable = false;
      let tableContainer = null;
      
      if (selection.rangeCount > 0) {
        let node = selection.getRangeAt(0).commonAncestorContainer;
        while (node && node !== editorRef.current) {
          if (node.nodeType === 1 && node.hasAttribute('data-block-type') && 
              node.getAttribute('data-block-type') === 'table') {
            inTable = true;
            tableContainer = node;
            break;
          }
          node = node.parentNode;
        }
      }
      
      if (inTable && tableContainer) {
        // Insert table after the current table
        const newRange = document.createRange();
        newRange.setStartAfter(tableContainer);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
        
        // Create a new body paragraph after the table, then insert table after that
        const bodyPara = document.createElement('div');
        bodyPara.setAttribute('data-block-type', 'body');
        bodyPara.innerHTML = '<br>';
        applyBlockStyle(bodyPara, 'body');
        newRange.insertNode(bodyPara);
        
        // Now insert the table
        newRange.setStartAfter(bodyPara);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
      
      // Insert table
      createTable(3, 3);
    } else {
      // If title is focused, apply block format to title
      if (isTitleFocused && titleRef.current) {
        applyBlockStyle(titleRef.current, formatId);
        titleRef.current.focus();
        handleTitleInput();
      } else {
        applyBlockFormat(formatId);
      }
    }
  };

  const getActiveFormats = () => {
    const inline = {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline')
    };

    let block = 'body';
    let inTable = false;
    
    // Check if title is focused
    if (isTitleFocused && titleRef.current) {
      block = titleRef.current.getAttribute('data-block-type') || 'body';
    } else {
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        let node = selection.getRangeAt(0).commonAncestorContainer;
        
        // Check if we're inside a table
        let checkNode = node;
        while (checkNode && checkNode !== editorRef.current) {
          if (checkNode.tagName === 'TABLE' || 
              (checkNode.nodeType === 1 && checkNode.hasAttribute('data-block-type') && 
               checkNode.getAttribute('data-block-type') === 'table')) {
            inTable = true;
            block = 'body'; // Always show body as active in tables
            break;
          }
          checkNode = checkNode.parentNode;
        }
        
        // If not in table, find block type
        if (!inTable) {
          while (node && node !== editorRef.current) {
            if (node.nodeType === 1 && node.hasAttribute('data-block-type')) {
              block = node.getAttribute('data-block-type');
              break;
            }
            node = node.parentNode;
          }
        }
      }
    }

    return { inline, block, inTable };
  };

  const handleTitleInput = () => {
    if (titleRef.current) {
      const content = titleRef.current.innerHTML;
      updateNote({ ...note, title: content, updatedAt: Date.now() });
    }
  };

  const handleTitleKeyDown = (e) => {
    // Handle keyboard shortcuts for title
    if (e.metaKey || e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          if (e.shiftKey) {
            // Shift+Cmd+B for Body style
            applyBlockStyle(titleRef.current, 'body');
            handleTitleInput();
          } else {
            // Cmd+B for Bold
            applyInlineFormat('bold');
          }
          break;
        case 'i':
          e.preventDefault();
          applyInlineFormat('italic');
          break;
        case 'u':
          e.preventDefault();
          applyInlineFormat('underline');
          break;
        case '1':
          if (e.altKey) {
            e.preventDefault();
            applyBlockStyle(titleRef.current, 'title');
            handleTitleInput();
          }
          break;
        case '2':
          if (e.altKey) {
            e.preventDefault();
            applyBlockStyle(titleRef.current, 'heading');
            handleTitleInput();
          }
          break;
        case '3':
          if (e.altKey) {
            e.preventDefault();
            applyBlockStyle(titleRef.current, 'subheading');
            handleTitleInput();
          }
          break;
        case 'm':
          if (e.altKey) {
            e.preventDefault();
            applyBlockStyle(titleRef.current, 'monospace');
            handleTitleInput();
          }
          break;
      }
    }

    // Move to body editor when pressing Enter in title
    if (e.key === 'Enter') {
      e.preventDefault();
      editorRef.current?.focus();
      
      // Move cursor to start of body
      const selection = window.getSelection();
      const range = document.createRange();
      range.setStart(editorRef.current, 0);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };

  const handleKeyDown = (e) => {
    // Handle keyboard shortcuts
    if (e.metaKey || e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          if (e.shiftKey) {
            // Shift+Cmd+B for Body style
            applyBlockFormat('body');
          } else {
            // Cmd+B for Bold
            applyInlineFormat('bold');
          }
          break;
        case 'i':
          e.preventDefault();
          applyInlineFormat('italic');
          break;
        case 'u':
          e.preventDefault();
          applyInlineFormat('underline');
          break;
        case '1':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('title');
          }
          break;
        case '2':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('heading');
          }
          break;
        case '3':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('subheading');
          }
          break;
        case '7':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('numbered');
          }
          break;
        case '8':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('bulleted');
          }
          break;
        case '9':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('blockquote');
          }
          break;
        case 'm':
          if (e.altKey) {
            e.preventDefault();
            applyBlockFormat('monospace');
          }
          break;
        case 't':
          if (e.altKey) {
            e.preventDefault();
            createTable(3, 3);
          }
          break;
      }
    }

    // Handle Enter key for block formatting
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      
      // Find the current block element
      let currentBlock = range.commonAncestorContainer;
      while (currentBlock && currentBlock !== editorRef.current && currentBlock.nodeType !== 1) {
        currentBlock = currentBlock.parentNode;
      }
      
      // If we're at the root, find the actual block
      if (currentBlock === editorRef.current) {
        currentBlock = range.startContainer;
        while (currentBlock && currentBlock.parentNode !== editorRef.current) {
          currentBlock = currentBlock.parentNode;
        }
      }
      
      const isCurrentBlockEmpty = currentBlock && 
        (currentBlock.textContent.trim() === '' || currentBlock.innerHTML === '<br>');
      
      // If current block is empty and not body, convert to body (double enter behavior)
      const currentBlockType = currentBlock?.getAttribute('data-block-type');
      const shouldResetToBody = isCurrentBlockEmpty && currentBlockType !== 'body';
      
      if (shouldResetToBody) {
        applyBlockStyle(currentBlock, 'body');
        handleInput();
        return;
      }
      
      // Create new div - for lists, keep the same style; otherwise default to body
      const isListItem = currentBlockType === 'numbered' || currentBlockType === 'bulleted';
      const newBlockType = isListItem ? currentBlockType : 'body';
      
      const newDiv = document.createElement('div');
      newDiv.innerHTML = '<br>';
      newDiv.setAttribute('data-block-type', newBlockType);
      applyBlockStyle(newDiv, newBlockType);
      
      // For numbered lists, increment the number
      if (newBlockType === 'numbered' && currentBlock) {
        const currentNumber = parseInt(currentBlock.getAttribute('data-list-number')) || 1;
        newDiv.setAttribute('data-list-number', currentNumber + 1);
        updateNumberedListNumbers(currentBlock, newDiv);
      }
      
      // Insert after the current block (not at cursor position)
      if (currentBlock && currentBlock.parentNode === editorRef.current) {
        currentBlock.parentNode.insertBefore(newDiv, currentBlock.nextSibling);
      } else {
        editorRef.current.appendChild(newDiv);
      }
      
      // Move cursor to the beginning of the new div
      const newRange = document.createRange();
      newRange.setStart(newDiv, 0);
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);
      
      handleInput();
    }
  };

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'white',
      overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Formatting Toolbar */}
      <FormattingToolbar 
        onFormatClick={handleFormatClick}
        getActiveFormats={getActiveFormats}
        onNewNote={onNewNote}
      />
      
      {/* Editor Header */}
      <div style={{
        borderBottom: '1px solid #e2e8f0',
        padding: '12px 32px',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{
          fontSize: '12px',
          color: '#64748b'
        }}>
          Last edited: {formatDate(note.updatedAt)}
        </div>
      </div>

      {/* Editor Content */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px 32px'
      }}>
        <style>{`
          [contenteditable][data-placeholder]:empty:before {
            content: attr(data-placeholder);
            color: #cbd5e1;
          }
          
          [data-block-type="bulleted"]::before {
            content: "•";
            position: absolute;
            left: 12px;
            color: #64748b;
            font-size: 20px;
            line-height: 1.6;
          }
          
          [data-block-type="numbered"]::before {
            content: attr(data-list-number) ".";
            position: absolute;
            left: 8px;
            color: #64748b;
            font-weight: 500;
            line-height: 1.6;
          }
          
          table td, table th {
            outline: none;
          }
          
          table td:focus, table th:focus {
            outline: 2px solid #3b82f6;
            outline-offset: -2px;
          }
        `}</style>
        
        <div
          ref={titleRef}
          contentEditable
          onInput={handleTitleInput}
          onKeyDown={handleTitleKeyDown}
          onFocus={() => setIsTitleFocused(true)}
          onBlur={() => setIsTitleFocused(false)}
          data-block-type="body"
          suppressContentEditableWarning
          style={{
            width: '100%',
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '24px',
            backgroundColor: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#0f172a',
            fontFamily: 'inherit',
            minHeight: '36px'
          }}
          data-placeholder="Note Title"
        />

        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          style={{
            minHeight: '400px',
            outline: 'none',
            fontSize: '16px',
            lineHeight: '1.6',
            color: '#334155'
          }}
          suppressContentEditableWarning
        />
      </div>
    </div>
  );
}