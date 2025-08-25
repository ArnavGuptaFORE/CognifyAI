import { LearningSpace } from '@/types'
import { FileText, Loader2 } from 'lucide-react'

interface SummaryTabProps {
  learningSpace: LearningSpace
  loading: boolean
}

export default function SummaryTab({ learningSpace, loading }: SummaryTabProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Generating your personalized study summary...</p>
        </div>
      </div>
    )
  }

  if (!learningSpace.aiContent?.summary) {
    return (
      <div className="text-center py-12">
        <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Summary Available</h3>
        <p className="text-gray-600">
          AI-generated summary will appear here once your content is processed.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 mb-6">
        <FileText className="h-6 w-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-900">Study Summary</h2>
      </div>

      <div className="prose prose-lg max-w-none">
        <div 
          className="text-gray-700 leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ 
            __html: learningSpace.aiContent.summary.replace(/\n/g, '<br />') 
          }}
        />
      </div>

      {/* Original Material */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Original Material</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          {learningSpace.materials.fileName && (
            <div className="flex items-center space-x-2 text-gray-600 mb-3">
              <FileText className="h-4 w-4" />
              <span className="text-sm font-medium">Source: {learningSpace.materials.fileName}</span>
            </div>
          )}
          <div className="text-gray-700 text-sm max-h-40 overflow-y-auto whitespace-pre-wrap">
            {learningSpace.materials.text}
          </div>
        </div>
      </div>
    </div>
  )
}
