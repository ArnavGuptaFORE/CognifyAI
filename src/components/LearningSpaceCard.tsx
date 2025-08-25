import Link from 'next/link'
import { Calendar, TrendingUp, FileText, Clock, Trash2, MoreVertical } from 'lucide-react'
import { LearningSpace } from '@/types'
import { useState } from 'react'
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

interface LearningSpaceCardProps {
  space: LearningSpace
  onDelete?: (spaceId: string) => void
}

export default function LearningSpaceCard({ space, onDelete }: LearningSpaceCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const getProgressColor = (progress: number) => {
    if (progress === 0) return 'bg-gray-200'
    if (progress < 30) return 'bg-red-500'
    if (progress < 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStatusText = (progress: number) => {
    if (progress === 0) return 'Not Started'
    if (progress === 100) return 'Completed'
    return 'In Progress'
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowDeleteDialog(true)
  }

  const confirmDelete = () => {
    if (onDelete) {
      onDelete(space.id)
    }
    setShowDeleteDialog(false)
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100 p-6 h-full relative group">
        {/* Header with dropdown */}
        <div className="mb-4">
          <div className="flex items-start justify-between">
            <Link href={`/learning-space/${space.id}`} className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-purple-600 transition-colors">
                {space.title}
              </h3>
            </Link>
            
            {onDelete && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                    }}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          
          {space.description && (
            <Link href={`/learning-space/${space.id}`}>
              <p className="text-sm text-gray-600 line-clamp-2">{space.description}</p>
            </Link>
          )}
        </div>

        <Link href={`/learning-space/${space.id}`}>
          {/* Progress */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm text-gray-600">{space.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getProgressColor(space.progress)}`}
                style={{ width: `${space.progress}%` }}
              />
            </div>
          </div>

          {/* Status and Date */}
          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{getStatusText(space.progress)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(space.updatedAt)}</span>
            </div>
          </div>

          {/* Materials */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <FileText className="h-4 w-4" />
              <span>
                {space.materials.fileName ? space.materials.fileName : 'Text Material'}
              </span>
            </div>
            
            {space.aiContent && (
              <div className="flex items-center space-x-1 text-sm text-purple-600">
                <TrendingUp className="h-4 w-4" />
                <span>AI Ready</span>
              </div>
            )}
          </div>

          {/* Hover effect */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <span className="text-sm text-purple-600 hover:text-purple-700 font-medium">
              Continue Learning →
            </span>
          </div>
        </Link>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Learning Space</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{space.title}"? This action cannot be undone.
              All AI-generated content and progress will be permanently lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
