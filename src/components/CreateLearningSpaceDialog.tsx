'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Upload, FileText, File, AlertCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { useAuth } from './AuthProvider'
import { isValidFileType, getFileTypeDescription } from '@/lib/pdfUtils'

// Simple inline function to replace extractTextFromPDF since we've disabled PDF extraction
const extractTextFromPDF = async (file: File): Promise<string> => {
  throw new Error('📄 PDF text extraction is temporarily disabled due to technical issues.\n\n' +
                '💡 **Simple Solution:**\n' +
                '1. Open your PDF in any PDF viewer\n' +
                '2. Select all text (Ctrl+A)\n' +
                '3. Copy the text (Ctrl+C)\n' +
                '4. Choose "Enter text manually" instead\n' +
                '5. Paste your content in the text area below\n\n' +
                'This will give you the exact same AI-powered features!')
}

interface CreateLearningSpaceDialogProps {
  open: boolean
  onClose: () => void
}

export default function CreateLearningSpaceDialog({ open, onClose }: CreateLearningSpaceDialogProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    textContent: '',
  })
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [materialType, setMaterialType] = useState<'text' | 'file'>('text')
  const [fileContent, setFileContent] = useState<string>('')
  const [extractingText, setExtractingText] = useState(false)
  const [extractionError, setExtractionError] = useState<string | null>(null)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'text/html': ['.html', '.htm'],
    },
    multiple: false,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        
        // Check if file type is supported
        if (!isValidFileType(file)) {
          setExtractionError(`Unsupported file type: ${getFileTypeDescription(file)}. Please use PDF, TXT, or HTML files.`)
          return
        }
        
        setUploadedFile(file)
        setMaterialType('file')
        setExtractionError(null)
        setExtractingText(true)
        
        try {
          let content = ''
          
          if (file.type === 'application/pdf') {
            // Skip PDF extraction due to consistent issues - guide user to manual input
            throw new Error('📄 PDF text extraction is temporarily disabled due to technical issues.\n\n' +
                          '💡 **Simple Solution:**\n' +
                          '1. Open your PDF in any PDF viewer\n' +
                          '2. Select all text (Ctrl+A)\n' +
                          '3. Copy the text (Ctrl+C)\n' +
                          '4. Choose "Enter text manually" instead\n' +
                          '5. Paste your content in the text area below\n\n' +
                          'This will give you the exact same AI-powered features!')
          } else if (file.type === 'text/plain' || file.type === 'text/markdown' || file.type === 'text/html') {
            // For text files, read directly
            content = await file.text()
          }
          
          if (content.trim().length === 0) {
            throw new Error('No readable text found in the file')
          }
          
          setFileContent(content)
          console.log('Successfully extracted text from file:', file.name, 'Length:', content.length)
        } catch (error) {
          console.error('File extraction error:', error)
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
          setExtractionError(errorMessage)
          setFileContent(`File uploaded: ${file.name}\n\n${errorMessage}`)
        } finally {
          setExtractingText(false)
        }
      }
    },
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      // Create learning space
      const contentToSave = materialType === 'text' ? formData.textContent : fileContent
      
      const newSpace = {
        id: Date.now().toString(), // Simple ID generation
        title: formData.title,
        description: formData.description,
        userId: user.uid,
        createdAt: new Date(),
        updatedAt: new Date(),
        progress: 0,
        materials: {
          text: contentToSave,
          fileName: uploadedFile?.name || undefined,
        },
      }

      // Save to localStorage
      const existingSpaces = localStorage.getItem(`learning_spaces_${user.uid}`)
      const spaces = existingSpaces ? JSON.parse(existingSpaces) : []
      spaces.push(newSpace)
      localStorage.setItem(`learning_spaces_${user.uid}`, JSON.stringify(spaces))

      // Navigate to the new learning space
      router.push(`/learning-space/${newSpace.id}`)
      onClose()
    } catch (error) {
      console.error('Error creating learning space:', error)
      alert('Failed to create learning space. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setFormData({ title: '', description: '', textContent: '' })
    setUploadedFile(null)
    setMaterialType('text')
    setFileContent('')
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Create New Learning Space</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Learning Space Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g., Quantum Physics Basics, Calculus Derivatives, etc."
              required
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <input
              type="text"
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Brief description of what you want to learn"
            />
          </div>

          {/* Material Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Study Material *
            </label>
            <div className="flex space-x-4 mb-4">
              <button
                type="button"
                onClick={() => setMaterialType('text')}
                className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                  materialType === 'text'
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <FileText className="h-5 w-5" />
                <span>Text Content</span>
              </button>
              <button
                type="button"
                onClick={() => setMaterialType('file')}
                className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                  materialType === 'file'
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <File className="h-5 w-5" />
                <span>Upload File</span>
              </button>
            </div>

            {materialType === 'text' ? (
              <textarea
                id="textContent"
                name="textContent"
                value={formData.textContent}
                onChange={handleInputChange}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Paste your study material here (notes, textbook content, articles, etc.)"
                required={materialType === 'text'}
              />
            ) : (
              <div>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  {extractingText ? (
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
                      <p className="text-sm text-purple-600">Extracting text from file...</p>
                    </div>
                  ) : uploadedFile ? (
                    <div>
                      <p className="text-sm font-medium text-gray-900">{uploadedFile.name}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB • {getFileTypeDescription(uploadedFile)}
                      </p>
                      {extractionError && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
                          <div className="flex items-center">
                            <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                            <p className="text-xs text-red-600">{extractionError}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">
                        Drop your files here, or <span className="text-purple-600">browse</span>
                      </p>
                      <p className="text-xs text-gray-500">
                        Supports PDF, TXT, HTML, and Markdown files
                      </p>
                    </div>
                  )}
                </div>
                
                {fileContent && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      File Content Preview:
                    </label>
                    <textarea
                      value={fileContent}
                      onChange={(e) => setFileContent(e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                      placeholder="File content will appear here..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      You can edit the extracted content above before saving.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || extractingText || !formData.title || (materialType === 'text' && !formData.textContent) || (materialType === 'file' && !fileContent)}
              className="cognify-gradient text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : extractingText ? 'Extracting Text...' : 'Create Learning Space'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
