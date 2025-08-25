import { NextRequest, NextResponse } from 'next/server'
import { generateMindMap } from '@/lib/groq'

export async function POST(request: NextRequest) {
  try {
    const { content, topic } = await request.json()

    if (!content || !topic) {
      return NextResponse.json(
        { error: 'Content and topic are required' },
        { status: 400 }
      )
    }

    const mindMap = await generateMindMap(content, topic)

    return NextResponse.json({ mindMap })
  } catch (error) {
    console.error('Error generating mind map:', error)
    return NextResponse.json(
      { error: 'Failed to generate mind map' },
      { status: 500 }
    )
  }
}
