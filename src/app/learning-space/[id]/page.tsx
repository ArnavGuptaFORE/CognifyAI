'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Brain, ArrowLeft, FileText, Headphones, Brain as BrainIcon, HelpCircle, ExternalLink, Loader2, Trash2, MoreVertical } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { LearningSpace } from '@/types'
import SummaryTab from '@/components/SummaryTab'
import AudioTab from '@/components/AudioTab'
import QuizTab from '@/components/QuizTab'
import MindMapTab from '@/components/MindMapTab'
import RecommendationsTab from '@/components/RecommendationsTab'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function LearningSpacePage() {
  const { id } = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [learningSpace, setLearningSpace] = useState<LearningSpace | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('summary')
  const [generatingContent, setGeneratingContent] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    loadLearningSpace()
  }, [user, id, router])

  const loadLearningSpace = async () => {
    try {
      // Load from localStorage
      const savedSpaces = localStorage.getItem(`learning_spaces_${user?.uid}`)
      if (!savedSpaces) {
        router.push('/dashboard')
        return
      }

      const spaces: LearningSpace[] = JSON.parse(savedSpaces).map((space: any) => ({
        ...space,
        createdAt: new Date(space.createdAt),
        updatedAt: new Date(space.updatedAt),
      }))

      const space = spaces.find(s => s.id === id)
      if (!space || space.userId !== user?.uid) {
        router.push('/dashboard')
        return
      }

      setLearningSpace(space)

      // Generate AI content if not already generated
      if (!space.aiContent) {
        generateAIContent(space)
      }
    } catch (error) {
      console.error('Error loading learning space:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const generateAIContent = async (space: LearningSpace) => {
    setGeneratingContent(true)
    try {
      const content = space.materials.text || 'No content available'
      const topic = space.title

      console.log('Generating AI content for:', { 
        topic, 
        contentLength: content.length,
        contentPreview: content.substring(0, 200) + '...'
      })

      // Call our API routes to generate AI content sequentially to avoid rate limits
      console.log('Generating AI content sequentially to avoid rate limits...')
      
      const summaryRes = await fetch('/api/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, topic }),
      })
      
      console.log('Summary generated, waiting 2 seconds before next API call...')
      await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds
      
      const quizRes = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, topic }),
      })
      
      console.log('Quiz generated, waiting 2 seconds before next API call...')
      await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds
      
      const mindMapRes = await fetch('/api/generate-mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, topic }),
      })
      
      console.log('Mind map generated, waiting 2 seconds before next API call...')
      await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds
      
      const recommendationsRes = await fetch('/api/generate-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      })

      console.log('API responses:', {
        summary: summaryRes.status,
        quiz: quizRes.status,
        mindMap: mindMapRes.status,
        recommendations: recommendationsRes.status
      })

      // Check for errors
      if (!summaryRes.ok) {
        const errorText = await summaryRes.text()
        console.error('Summary API error:', errorText)
        throw new Error(`Summary generation failed: ${errorText}`)
      }

      const [summary, quiz, mindMap, recommendations] = await Promise.all([
        summaryRes.json(),
        quizRes.json(),
        mindMapRes.json(),
        recommendationsRes.json(),
      ])

      console.log('AI content generated successfully')

      const aiContent = {
        summary: summary.summary,
        quiz: quiz.quiz,
        mindMap: mindMap.mindMap,
        recommendations: recommendations.recommendations,
      }

      // Update the learning space with AI content in localStorage
      const savedSpaces = localStorage.getItem(`learning_spaces_${user?.uid}`)
      if (savedSpaces) {
        const spaces = JSON.parse(savedSpaces)
        const spaceIndex = spaces.findIndex((s: any) => s.id === space.id)
        if (spaceIndex !== -1) {
          spaces[spaceIndex].aiContent = aiContent
          spaces[spaceIndex].updatedAt = new Date().toISOString()
          localStorage.setItem(`learning_spaces_${user?.uid}`, JSON.stringify(spaces))
        }
      }

      // Update local state
      setLearningSpace(prev => prev ? { ...prev, aiContent } : null)
    } catch (error) {
      console.error('Error generating AI content:', error)
    } finally {
      setGeneratingContent(false)
    }
  }

  const handleDeleteSpace = () => {
    if (!user || !learningSpace) return

    try {
      // Load current spaces from localStorage
      const savedSpaces = localStorage.getItem(`learning_spaces_${user.uid}`)
      if (!savedSpaces) return

      const spaces: LearningSpace[] = JSON.parse(savedSpaces)
      
      // Remove the current space
      const updatedSpaces = spaces.filter(space => space.id !== learningSpace.id)
      
      // Update localStorage
      localStorage.setItem(`learning_spaces_${user.uid}`, JSON.stringify(updatedSpaces))
      
      // Redirect to dashboard
      router.push('/dashboard')
    } catch (error) {
      console.error('Error deleting learning space:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-cyan-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  if (!learningSpace) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Learning Space Not Found</h1>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-purple-600 hover:text-purple-700"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'summary', label: 'Summary Notes', icon: FileText },
    { id: 'audio', label: 'Audio Overview', icon: Headphones },
    { id: 'quiz', label: 'Knowledge Quiz', icon: HelpCircle },
    { id: 'mindmap', label: 'Concept Mind Map', icon: BrainIcon },
    { id: 'recommendations', label: 'Recommended Materials', icon: ExternalLink },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-cyan-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Dashboard</span>
            </button>
            <div className="flex items-center space-x-2">
              <Brain className="h-6 w-6 text-purple-600" />
              <span className="text-lg font-bold cognify-text-gradient">Cognify</span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Learning Space
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-2">
            <h1 className="text-3xl font-bold text-gray-900 flex-1">
              {learningSpace.title}
            </h1>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Learning Space
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          {learningSpace.description && (
            <p className="text-gray-600 mb-4">{learningSpace.description}</p>
          )}
          
          {/* Progress */}
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Learning Progress</span>
              <span className="text-sm text-gray-600">{learningSpace.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500"
                style={{ width: `${learningSpace.progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* AI Content Generation Loading */}
        {generatingContent && (
          <div className="bg-white rounded-lg p-8 mb-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Generating AI Content</h3>
            <p className="text-gray-600">
              Cognify is analyzing your material and creating personalized learning resources...
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                const hasContent = learningSpace.aiContent && 
                  (tab.id === 'summary' ? learningSpace.aiContent.summary :
                   tab.id === 'quiz' ? learningSpace.aiContent.quiz :
                   tab.id === 'mindmap' ? learningSpace.aiContent.mindMap :
                   tab.id === 'recommendations' ? learningSpace.aiContent.recommendations :
                   false)
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                      isActive
                        ? 'border-purple-500 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                    {hasContent && !generatingContent && (
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'summary' && (
              <SummaryTab
                learningSpace={learningSpace}
                loading={generatingContent}
              />
            )}
            {activeTab === 'audio' && (
              <AudioTab
                learningSpace={learningSpace}
                loading={generatingContent}
              />
            )}
            {activeTab === 'quiz' && (
              <QuizTab
                learningSpace={learningSpace}
                loading={generatingContent}
              />
            )}
            {activeTab === 'mindmap' && (
              <MindMapTab
                learningSpace={learningSpace}
                loading={generatingContent}
              />
            )}
            {activeTab === 'recommendations' && (
              <RecommendationsTab
                learningSpace={learningSpace}
                loading={generatingContent}
              />
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Learning Space</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{learningSpace?.title}"? This action cannot be undone.
              All AI-generated content, progress, and materials will be permanently lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSpace}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
