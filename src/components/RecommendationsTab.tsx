import { LearningSpace, Recommendation } from '@/types'
import { ExternalLink, Loader2, BookOpen, Video, GraduationCap, Book } from 'lucide-react'

interface RecommendationsTabProps {
  learningSpace: LearningSpace
  loading: boolean
}

export default function RecommendationsTab({ learningSpace, loading }: RecommendationsTabProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Finding the best learning resources for you...</p>
        </div>
      </div>
    )
  }

  if (!learningSpace.aiContent?.recommendations || learningSpace.aiContent.recommendations.length === 0) {
    return (
      <div className="text-center py-12">
        <ExternalLink className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Recommendations Available</h3>
        <p className="text-gray-600">
          AI-generated resource recommendations will appear here once your content is processed.
        </p>
      </div>
    )
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return Video
      case 'course':
        return GraduationCap
      case 'book':
        return Book
      default:
        return BookOpen
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'video':
        return 'bg-red-100 text-red-600'
      case 'course':
        return 'bg-blue-100 text-blue-600'
      case 'book':
        return 'bg-green-100 text-green-600'
      default:
        return 'bg-purple-100 text-purple-600'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 mb-6">
        <ExternalLink className="h-6 w-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-900">Recommended Learning Materials</h2>
      </div>

      <p className="text-gray-600 mb-6">
        Based on your topic "{learningSpace.title}", here are curated resources to deepen your understanding:
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        {learningSpace.aiContent.recommendations.map((recommendation, index) => {
          const Icon = getTypeIcon(recommendation.type)
          const typeColor = getTypeColor(recommendation.type)

          return (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4">
                <div className={`p-2 rounded-lg ${typeColor}`}>
                  <Icon className="h-6 w-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${typeColor}`}>
                      {recommendation.type.charAt(0).toUpperCase() + recommendation.type.slice(1)}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {recommendation.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {recommendation.description}
                  </p>
                  
                  <a
                    href={recommendation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-purple-600 hover:text-purple-700 font-medium text-sm"
                  >
                    <span>View Resource</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Additional Learning Tips */}
      <div className="bg-gradient-to-r from-purple-50 to-cyan-50 rounded-lg p-6 mt-8">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">💡 Learning Tips</h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Active Learning</h5>
            <p className="text-gray-600">
              Take notes while consuming these resources and try to connect new information with what you've already learned.
            </p>
          </div>
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Diverse Sources</h5>
            <p className="text-gray-600">
              Use multiple types of resources (videos, articles, books) to reinforce learning through different modalities.
            </p>
          </div>
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Practice Application</h5>
            <p className="text-gray-600">
              Look for practice problems or real-world applications of the concepts you're learning.
            </p>
          </div>
          <div>
            <h5 className="font-medium text-gray-900 mb-2">Spaced Repetition</h5>
            <p className="text-gray-600">
              Return to these resources periodically to reinforce your understanding over time.
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <h4 className="font-semibold text-gray-900 mb-2">Found these helpful?</h4>
        <p className="text-gray-600 text-sm mb-4">
          We're constantly improving our recommendations. Let us know if these resources were useful!
        </p>
        <div className="flex justify-center space-x-4">
          <button className="text-green-600 hover:text-green-700 text-sm font-medium">
            👍 Helpful
          </button>
          <button className="text-red-600 hover:text-red-700 text-sm font-medium">
            👎 Not helpful
          </button>
        </div>
      </div>
    </div>
  )
}
