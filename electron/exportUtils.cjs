const { Document, Paragraph, TextRun, Packer, HeadingLevel } = require('docx');
const fs = require('fs');
const path = require('path');

/**
 * Convert HTML to plain text (for Word/Pages exports)
 */
function htmlToPlainText(html) {
  if (!html) return '';
  
  let text = html.replace(/<[^>]*>/g, '');
  text = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  
  return text.trim();
}

/**
 * Export note as PDF using Electron's print to PDF
 * This creates an exact visual replica of the note
 */
async function exportToPDF(note, filePath, mainWindow) {
  try {
    // Create HTML for printing
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            @page {
              margin: 0.25in;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              line-height: 1.6;
              color: #000;
              max-width: 8.5in;
              margin: 0 auto;
              padding: 20px;
            }
            h1 {
              font-size: 28px;
              font-weight: 600;
              margin-bottom: 8px;
              color: #1e293b;
            }
            .date {
              font-size: 12px;
              color: #64748b;
              margin-bottom: 24px;
            }
            .content {
              font-size: 14px;
              line-height: 1.8;
            }
            .content p {
              margin: 12px 0;
            }
            .content strong {
              font-weight: 600;
            }
            .content em {
              font-style: italic;
            }
            .content u {
              text-decoration: underline;
            }
          </style>
        </head>
        <body>
          <h1>${note.title || 'Untitled Note'}</h1>
          ${note.updatedAt ? `<div class="date">Last updated: ${new Date(note.updatedAt).toLocaleString()}</div>` : ''}
          <div class="content">
            ${note.content || ''}
          </div>
        </body>
      </html>
    `;

    // Create a temporary HTML file
    const tempHtmlPath = path.join(require('os').tmpdir(), `note-${Date.now()}.html`);
    fs.writeFileSync(tempHtmlPath, htmlContent);

    // Create a new hidden window for printing
    const { BrowserWindow } = require('electron');
    const printWindow = new BrowserWindow({
      show: false,
      webPreferences: {
        nodeIntegration: false
      }
    });

    // Load the HTML
    await printWindow.loadFile(tempHtmlPath);

    // Wait for content to load
    await new Promise(resolve => setTimeout(resolve, 500));

    // Print to PDF
    const pdfData = await printWindow.webContents.printToPDF({
      printBackground: true,
      preferCSSPageSize: true,
      margins: {
        marginType: 'custom',
        top: 0.5,
        bottom: 0.5,
        left: 0.5,
        right: 0.5
      }
    });

    // Save the PDF
    fs.writeFileSync(filePath, pdfData);

    // Clean up
    printWindow.close();
    fs.unlinkSync(tempHtmlPath);

    return filePath;
  } catch (error) {
    throw error;
  }
}

/**
 * Export note to Word format
 */
async function exportToWord(note, filePath) {
  try {
    const plainTitle = htmlToPlainText(note.title) || 'Untitled Note';
    const plainContent = htmlToPlainText(note.content) || '';

    const children = [
      new Paragraph({
        text: plainTitle,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 200 }
      })
    ];

    if (note.updatedAt) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Last updated: ${new Date(note.updatedAt).toLocaleString()}`,
              size: 18,
              color: '666666'
            })
          ],
          spacing: { after: 300 }
        })
      );
    }

    const contentLines = plainContent.split('\n');
    contentLines.forEach(line => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line || ' ',
              size: 22
            })
          ],
          spacing: { after: 120 }
        })
      );
    });

    const doc = new Document({
      sections: [{ properties: {}, children }]
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(filePath, buffer);
    
    return filePath;
  } catch (error) {
    throw error;
  }
}

/**
 * Export note to Pages format
 */
async function exportToPages(note, filePath) {
  try {
    const plainTitle = htmlToPlainText(note.title) || 'Untitled Note';
    const plainContent = htmlToPlainText(note.content) || '';

    const children = [
      new Paragraph({
        text: plainTitle,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 300 }
      })
    ];

    if (note.updatedAt) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Last updated: ${new Date(note.updatedAt).toLocaleString()}`,
              size: 18,
              color: '666666',
              italics: true
            })
          ],
          spacing: { after: 400 }
        })
      );
    }

    const contentLines = plainContent.split('\n');
    contentLines.forEach(line => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line || ' ',
              size: 24
            })
          ],
          spacing: { after: 140 }
        })
      );
    });

    const doc = new Document({
      sections: [{ properties: {}, children }]
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(filePath, buffer);
    
    return filePath;
  } catch (error) {
    throw error;
  }
}

module.exports = {
  exportToPDF,
  exportToWord,
  exportToPages
};
