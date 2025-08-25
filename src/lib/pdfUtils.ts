// PDF.js functionality disabled to avoid worker loading issues
// Users will be guided to use manual text input instead

export async function extractTextFromPDF(file: File): Promise<string> {
  // PDF extraction is disabled to avoid technical issues
  throw new Error('📄 PDF text extraction is temporarily disabled due to technical issues.\n\n' +
                '💡 **Simple Solution:**\n' +
                '1. Open your PDF in any PDF viewer\n' +
                '2. Select all text (Ctrl+A)\n' +
                '3. Copy the text (Ctrl+C)\n' +
                '4. Choose "Enter text manually" instead\n' +
                '5. Paste your content in the text area below\n\n' +
                'This will give you the exact same AI-powered features!')
}

export function isValidFileType(file: File): boolean {
  const supportedTypes = [
    'text/plain',
    'application/pdf',
    'text/markdown',
    'text/html'
  ]
  
  return supportedTypes.includes(file.type)
}

export function getFileTypeDescription(file: File): string {
  switch (file.type) {
    case 'text/plain':
      return 'Text file'
    case 'application/pdf':
      return 'PDF document'
    case 'text/markdown':
      return 'Markdown file'
    case 'text/html':
      return 'HTML file'
    default:
      return 'Unknown file type'
  }
}