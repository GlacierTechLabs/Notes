import React, { useState, useRef, useEffect } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  ChevronDown,
  Type,
  Heading1,
  Heading2,
  Code,
  ListOrdered,
  List,
  Quote,
  Table,
  Plus,
  FileText
} from 'lucide-react';

// Dropdown Component
function Dropdown({ label, icon: Icon, items, activeId, onSelect, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const activeItem = items.find(item => item.id === activeId);

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        onClick={(e) => {
          if (!disabled) {
            setIsOpen(!isOpen);
            e.currentTarget.blur();
          }
        }}
        onMouseDown={(e) => e.preventDefault()}
        disabled={disabled}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 10px',
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          cursor: disabled ? 'not-allowed' : 'pointer',
          fontSize: '13px',
          fontWeight: '500',
          color: disabled ? '#cbd5e1' : '#334155',
          transition: 'all 0.15s',
          minWidth: '140px',
          justifyContent: 'space-between',
          opacity: disabled ? 0.5 : 1,
          outline: 'none'
        }}
        onMouseEnter={(e) => {
          if (!disabled) e.currentTarget.style.backgroundColor = '#f8fafc';
        }}
        onMouseLeave={(e) => {
          if (!disabled) e.currentTarget.style.backgroundColor = 'white';
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {Icon && <Icon size={16} />}
          <span>{activeItem?.label || label}</span>
        </div>
        <ChevronDown size={14} style={{
          transition: 'transform 0.15s',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'
        }} />
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          backgroundColor: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          zIndex: 1000,
          minWidth: '200px',
          overflow: 'hidden'
        }}>
          {items.map((item) => {
            const ItemIcon = item.icon;
            const isActive = item.id === activeId;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id);
                  setIsOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  backgroundColor: isActive ? '#eff6ff' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: isActive ? '#3b82f6' : '#334155',
                  transition: 'background-color 0.15s',
                  textAlign: 'left'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = '#f8fafc';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ItemIcon size={16} />
                  <span>{item.label}</span>
                </div>
                {item.shortcut && (
                  <span style={{
                    fontSize: '11px',
                    color: '#94a3b8',
                    fontFamily: 'monospace'
                  }}>
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FormattingToolbar({ onFormatClick, getActiveFormats, onNewNote }) {
  const activeFormats = getActiveFormats();

  const textStyles = [
    { id: 'body', label: 'Body Text', icon: Type, shortcut: '⇧⌘B' },
    { id: 'title', label: 'Title', icon: Type, shortcut: '⇧⌘H' },
    { id: 'heading', label: 'Heading', icon: Heading1, shortcut: '⇧⌘J' },
    { id: 'subheading', label: 'Subheading', icon: Heading2, shortcut: '⇧⌘K' },
    { id: 'monospace', label: 'Monospace', icon: Code, shortcut: '⇧⌘M' },
  ];

  const listStyles = [
    { id: 'numbered', label: 'Numbered List', icon: ListOrdered, shortcut: '⇧⌘7' },
    { id: 'bulleted', label: 'Bulleted List', icon: List, shortcut: '⇧⌘8' },
    { id: 'blockquote', label: 'Blockquote', icon: Quote, shortcut: '⇧⌘9' },
  ];

  const inlineButtons = [
    { id: 'bold', icon: Bold, shortcut: '⌘B', label: 'Bold' },
    { id: 'italic', icon: Italic, shortcut: '⌘I', label: 'Italic' },
    { id: 'underline', icon: Underline, shortcut: '⌘U', label: 'Underline' },
  ];

  const isInTable = activeFormats.inTable;
  const currentBlockFormat = activeFormats.block || 'body';

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '10px 16px',
      backgroundColor: 'white',
      borderBottom: '1px solid #e2e8f0',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Left side - Formatting tools */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* New Note Button */}
        {onNewNote && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onNewNote();
              // Immediately blur the button to prevent it from receiving formatting actions
              e.currentTarget.blur();
            }}
            onMouseDown={(e) => {
              // Prevent the button from receiving focus
              e.preventDefault();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: '#3b82f6',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '500',
              color: 'white',
              transition: 'all 0.15s',
              marginRight: '4px',
              outline: 'none'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
            title="New Note (⌘N)"
          >
            <Plus size={16} />
            <span>New</span>
          </button>
        )}

        {/* Divider */}
        <div style={{
          width: '1px',
          height: '24px',
          backgroundColor: '#e2e8f0'
        }} />

        {/* Inline Formatting Buttons */}
        {inlineButtons.map(({ id, icon: Icon, shortcut, label }) => {
          const isActive = activeFormats.inline[id];
          return (
            <button
              key={id}
              onClick={(e) => {
                onFormatClick(id, true);
                e.currentTarget.blur();
              }}
              onMouseDown={(e) => e.preventDefault()}
              title={`${label} (${shortcut})`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                padding: '6px',
                backgroundColor: isActive ? '#eff6ff' : 'transparent',
                border: isActive ? '1px solid #3b82f6' : '1px solid transparent',
                borderRadius: '6px',
                cursor: 'pointer',
                color: isActive ? '#3b82f6' : '#64748b',
                transition: 'all 0.15s',
                outline: 'none'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#f8fafc';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Icon size={16} />
            </button>
          );
        })}

        {/* Divider */}
        <div style={{
          width: '1px',
          height: '24px',
          backgroundColor: '#e2e8f0'
        }} />

        {/* Text Style Dropdown */}
        <Dropdown
          label="Text Style"
          icon={Type}
          items={textStyles}
          activeId={currentBlockFormat}
          onSelect={(id) => onFormatClick(id, false)}
          disabled={isInTable}
        />

        {/* List Style Dropdown */}
        <Dropdown
          label="Lists & Blocks"
          icon={List}
          items={listStyles}
          activeId={currentBlockFormat}
          onSelect={(id) => onFormatClick(id, false)}
          disabled={isInTable}
        />

        {/* Table Button */}
        <button
          onClick={(e) => {
            if (!isInTable) {
              onFormatClick('table', false);
              e.currentTarget.blur();
            }
          }}
          onMouseDown={(e) => e.preventDefault()}
          disabled={isInTable}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            backgroundColor: 'transparent',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            cursor: isInTable ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            color: isInTable ? '#cbd5e1' : '#64748b',
            transition: 'all 0.15s',
            opacity: isInTable ? 0.5 : 1,
            outline: 'none'
          }}
          onMouseEnter={(e) => {
            if (!isInTable) e.currentTarget.style.backgroundColor = '#f8fafc';
          }}
          onMouseLeave={(e) => {
            if (!isInTable) e.currentTarget.style.backgroundColor = 'transparent';
          }}
          title="Insert Table (⇧⌘T)"
        >
          <Table size={16} />
          <span>Table</span>
        </button>
      </div>

      {/* Right side - Note indicator (optional) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
        color: '#94a3b8'
      }}>
        <FileText size={14} />
        <span>Note</span>
      </div>
    </div>
  );
}