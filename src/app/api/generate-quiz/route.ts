import { NextRequest, NextResponse } from 'next/server'
import { generateQuiz } from '@/lib/groq'

export async function POST(request: NextRequest) {
  try {
    const { content, topic } = await request.json()

    if (!content || !topic) {
      return NextResponse.json(
        { error: 'Content and topic are required' },
        { status: 400 }
      )
    }

    const quiz = await generateQuiz(content, topic)

    return NextResponse.json({ quiz })
  } catch (error) {
    console.error('Error generating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to generate quiz' },
      { status: 500 }
    )
  }
}
