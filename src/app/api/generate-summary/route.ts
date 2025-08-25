import { NextRequest, NextResponse } from 'next/server'
import { generateSummary } from '@/lib/groq'

export async function POST(request: NextRequest) {
  try {
    const { content, topic } = await request.json()

    if (!content || !topic) {
      return NextResponse.json(
        { error: 'Content and topic are required' },
        { status: 400 }
      )
    }

    console.log('Summary API - Topic:', topic)
    console.log('Summary API - Content length:', content.length)
    console.log('Summary API - Content preview:', content.substring(0, 300) + '...')

    const summary = await generateSummary(content, topic)

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Error generating summary:', error)
    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    )
  }
}
