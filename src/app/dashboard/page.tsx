'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Brain, Plus, BookOpen, TrendingUp, Clock, Settings } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import { LearningSpace } from '@/types'
import LearningSpaceCard from '@/components/LearningSpaceCard'
import CreateLearningSpaceDialog from '@/components/CreateLearningSpaceDialog'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [learningSpaces, setLearningSpaces] = useState<LearningSpace[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    loadLearningSpaces()
  }, [user, router])

  const loadLearningSpaces = () => {
    if (!user) return

    try {
      // Load learning spaces from localStorage
      const savedSpaces = localStorage.getItem(`learning_spaces_${user.uid}`)
      if (savedSpaces) {
        const spaces: LearningSpace[] = JSON.parse(savedSpaces).map((space: any) => ({
          ...space,
          createdAt: new Date(space.createdAt),
          updatedAt: new Date(space.updatedAt),
        }))
        setLearningSpaces(spaces.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()))
      }
    } catch (error) {
      console.error('Error loading learning spaces:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  const handleDeleteSpace = (spaceId: string) => {
    if (!user) return

    try {
      // Remove the space from the current state
      const updatedSpaces = learningSpaces.filter(space => space.id !== spaceId)
      setLearningSpaces(updatedSpaces)

      // Update localStorage
      localStorage.setItem(`learning_spaces_${user.uid}`, JSON.stringify(updatedSpaces))
      
      console.log('Learning space deleted successfully')
    } catch (error) {
      console.error('Error deleting learning space:', error)
    }
  }

  if (!user) return null

  const totalProgress = learningSpaces.length > 0 
    ? Math.round(learningSpaces.reduce((sum, space) => sum + space.progress, 0) / learningSpaces.length)
    : 0

  const completedSpaces = learningSpaces.filter(space => space.progress === 100).length
  const activeSpaces = learningSpaces.filter(space => space.progress > 0 && space.progress < 100).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-cyan-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-purple-600" />
            <span className="text-2xl font-bold cognify-text-gradient">Cognify</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Welcome back, <span className="font-semibold">{user.displayName || user.email}</span>!
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              <Settings className="h-5 w-5" />
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Learning Dashboard
          </h1>
          <p className="text-gray-600">
            Track your progress and continue your learning journey with Cognify
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Spaces</p>
                <p className="text-2xl font-bold text-gray-900">{learningSpaces.length}</p>
              </div>
              <BookOpen className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active</p>
                <p className="text-2xl font-bold text-gray-900">{activeSpaces}</p>
              </div>
              <Clock className="h-8 w-8 text-cyan-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedSpaces}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Average Progress</p>
                <p className="text-2xl font-bold text-gray-900">{totalProgress}%</p>
              </div>
              <div className="w-8 h-8 rounded-full cognify-gradient flex items-center justify-center">
                <span className="text-white text-sm font-bold">{totalProgress}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Spaces */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Your Learning Spaces</h2>
          <button
            onClick={() => setShowCreateDialog(true)}
            className="cognify-gradient text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Create New Space</span>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : learningSpaces.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Learning Spaces Yet</h3>
            <p className="text-gray-600 mb-6">
              Create your first learning space to start your personalized learning journey with Cognify.
            </p>
            <button
              onClick={() => setShowCreateDialog(true)}
              className="cognify-gradient text-white px-6 py-3 rounded-lg hover:opacity-90 transition-opacity"
            >
              Create Your First Space
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningSpaces.map((space) => (
              <LearningSpaceCard 
                key={space.id} 
                space={space} 
                onDelete={handleDeleteSpace}
              />
            ))}
          </div>
        )}

        {/* Create Learning Space Dialog */}
        <CreateLearningSpaceDialog
          open={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
        />
      </div>
    </div>
  )
}
