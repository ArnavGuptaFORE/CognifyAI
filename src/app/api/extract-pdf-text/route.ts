import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    
    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'File must be a PDF' }, { status: 400 })
    }
    
    console.log('Processing PDF file:', file.name, 'Size:', file.size)
    
    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    // Try pdf-parse first, with fallback to manual extraction
    try {
      // Dynamic import of pdf-parse to handle potential import issues
      const pdf = await import('pdf-parse').then(mod => mod.default || mod)
      
      console.log('Using pdf-parse for extraction')
      const data = await pdf(buffer, {
        max: 0, // Extract from all pages
      })
      
      console.log('PDF-parse extraction successful')
      console.log('Number of pages:', data.numpages)
      console.log('Text length:', data.text.length)
      console.log('Text preview:', data.text.substring(0, 300) + '...')
      
      let extractedText = data.text.trim()
      
      if (extractedText.length < 50) {
        console.log('pdf-parse extracted text too short, trying fallback')
        return await fallbackExtraction(buffer)
      }
      
      // Clean up the extracted text
      const cleanedText = extractedText
        .replace(/\s+/g, ' ') // Replace multiple spaces/newlines with single space
        .replace(/([a-z])([A-Z])/g, '$1 $2') // Add space between lowercase and uppercase
        .trim()
      
      console.log('Final cleaned text length:', cleanedText.length)
      console.log('Cleaned text preview:', cleanedText.substring(0, 300) + '...')
      
      return NextResponse.json({ 
        text: cleanedText,
        success: true,
        pages: data.numpages,
        method: 'pdf-parse'
      })
      
    } catch (pdfParseError) {
      console.error('pdf-parse failed or not available:', pdfParseError)
      console.log('Falling back to manual extraction')
      return await fallbackExtraction(buffer)
    }
    
  } catch (error) {
    console.error('Server PDF extraction error:', error)
    return NextResponse.json({ 
      error: 'Failed to process PDF file: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 })
  }
}

// Fallback extraction method using manual PDF parsing
async function fallbackExtraction(buffer: Buffer): Promise<NextResponse> {
  try {
    console.log('Starting fallback extraction method')
    
    const text = buffer.toString('latin1')
    
    // Enhanced text extraction patterns
    const textPatterns = [
      // Text in parentheses (most common for readable text)
      /\(([^)]{3,})\)/g,
      // Text between BT and ET markers (text objects)
      /BT\s+((?:[^E]|E(?!T))*)\s+ET/g,
      // Text after Tj commands
      /\]\s*TJ|Tj\s+/g,
      // Text in hex strings
      /<([0-9A-Fa-f\s]+)>/g,
      // Direct text content patterns
      /\/F\d+\s+\d+\s+Tf\s+([^\/\(\)]+)/g,
    ]
    
    let extractedText = ''
    const foundText = new Set() // Avoid duplicates
    
    // Extract text using parentheses pattern (most reliable)
    const parenthesesMatches = text.match(/\(([^)]{5,})\)/g)
    if (parenthesesMatches) {
      for (const match of parenthesesMatches) {
        const cleaned = match
          .replace(/^\(|\)$/g, '')
          .replace(/\\[nrtbf]/g, ' ')
          .replace(/\\./g, '')
          .replace(/[^\x20-\x7E]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
        
        if (cleaned.length > 5 && /[a-zA-Z]{3,}/.test(cleaned)) {
          foundText.add(cleaned)
        }
      }
    }
    
    // If parentheses method found substantial text, use it
    if (foundText.size > 10) {
      extractedText = Array.from(foundText).join(' ')
    } else {
      // Fallback to word extraction
      console.log('Using word-based extraction')
      const words = text
        .replace(/[^\x20-\x7E\n\r]/g, ' ')
        .replace(/\s+/g, ' ')
        .split(/\s+/)
        .filter(word => 
          word.length > 3 && 
          /^[a-zA-Z]+$/.test(word) && // Only letters
          !['obj', 'endobj', 'stream', 'endstream', 'xref', 'trailer', 'startxref'].includes(word.toLowerCase())
        )
      
      extractedText = words.join(' ')
    }
    
    console.log('Fallback extraction result length:', extractedText.length)
    console.log('Fallback text preview:', extractedText.substring(0, 300) + '...')
    
    if (extractedText.trim().length < 100) {
      console.log('All extraction methods failed - text too short')
      return NextResponse.json({ 
        error: 'Could not extract meaningful text from PDF. This might be a scanned document, image-based PDF, or encrypted PDF. Please try uploading a text-based PDF or copy-paste the content manually.',
        extractedText: extractedText.trim(),
        length: extractedText.trim().length,
        method: 'fallback-failed'
      }, { status: 400 })
    }
    
    // Clean the text
    const cleanedText = extractedText
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b(obj|endobj|stream|endstream|xref|trailer|startxref)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    
    console.log('Fallback extraction successful')
    console.log('Final cleaned text length:', cleanedText.length)
    console.log('Cleaned text preview:', cleanedText.substring(0, 300) + '...')
    
    return NextResponse.json({ 
      text: cleanedText,
      success: true,
      method: 'fallback'
    })
    
  } catch (fallbackError) {
    console.error('Fallback extraction also failed:', fallbackError)
    return NextResponse.json({ 
      error: 'All PDF extraction methods failed. Please try uploading a different PDF or copy-paste the text manually.'
    }, { status: 500 })
  }
}