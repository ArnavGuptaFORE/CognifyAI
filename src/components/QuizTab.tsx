'use client'

import { useState } from 'react'
import { LearningSpace, Question, QuizResult } from '@/types'
import { HelpCircle, Loader2, CheckCircle, XCircle, RotateCcw } from 'lucide-react'

interface QuizTabProps {
  learningSpace: LearningSpace
  loading: boolean
}

export default function QuizTab({ learningSpace, loading }: QuizTabProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({})
  const [showResults, setShowResults] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Generating your personalized quiz...</p>
        </div>
      </div>
    )
  }

  if (!learningSpace.aiContent?.quiz?.questions) {
    return (
      <div className="text-center py-12">
        <HelpCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Quiz Available</h3>
        <p className="text-gray-600">
          AI-generated quiz will appear here once your content is processed.
        </p>
      </div>
    )
  }

  const questions = learningSpace.aiContent.quiz.questions
  const totalQuestions = questions.length

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion]: answerIndex
    }))
  }

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setShowResults(true)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const calculateResults = (): QuizResult => {
    let correctCount = 0
    const answers = questions.map((question, index) => {
      const selectedAnswer = selectedAnswers[index] ?? -1
      const correct = selectedAnswer === question.correctAnswer
      if (correct) correctCount++
      
      return {
        questionId: question.id,
        selectedAnswer,
        correct
      }
    })

    return {
      score: Math.round((correctCount / totalQuestions) * 100),
      totalQuestions,
      answers,
      completedAt: new Date()
    }
  }

  const restartQuiz = () => {
    setCurrentQuestion(0)
    setSelectedAnswers({})
    setShowResults(false)
    setQuizStarted(true)
  }

  if (!quizStarted) {
    return (
      <div className="text-center py-12">
        <HelpCircle className="h-16 w-16 text-purple-600 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Knowledge Quiz</h2>
        <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
          Test your understanding with {totalQuestions} questions generated from your study material. 
          Take your time and think through each answer carefully.
        </p>
        <button
          onClick={() => setQuizStarted(true)}
          className="cognify-gradient text-white px-8 py-3 rounded-lg hover:opacity-90 transition-opacity text-lg font-semibold"
        >
          Start Quiz
        </button>
      </div>
    )
  }

  if (showResults) {
    const results = calculateResults()
    const passingScore = 70

    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${
            results.score >= passingScore ? 'bg-green-100' : 'bg-red-100'
          }`}>
            <span className={`text-3xl font-bold ${
              results.score >= passingScore ? 'text-green-600' : 'text-red-600'
            }`}>
              {results.score}%
            </span>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
          <p className="text-gray-600 mb-6">
            You scored {results.score}% ({results.answers.filter(a => a.correct).length} out of {totalQuestions} correct)
          </p>

          <button
            onClick={restartQuiz}
            className="cognify-gradient text-white px-6 py-3 rounded-lg hover:opacity-90 transition-opacity inline-flex items-center space-x-2"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Retake Quiz</span>
          </button>
        </div>

        {/* Detailed Results */}
        <div className="mt-8 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Detailed Results</h3>
          {questions.map((question, index) => {
            const userAnswer = selectedAnswers[index]
            const isCorrect = userAnswer === question.correctAnswer
            
            return (
              <div key={question.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  {isCorrect ? (
                    <CheckCircle className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600 mt-1 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 mb-2">
                      Question {index + 1}: {question.question}
                    </p>
                    <p className={`text-sm mb-1 ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                      Your answer: {question.options[userAnswer] || 'No answer selected'}
                    </p>
                    {!isCorrect && (
                      <p className="text-sm text-green-700 mb-2">
                        Correct answer: {question.options[question.correctAnswer]}
                      </p>
                    )}
                    {question.explanation && (
                      <p className="text-sm text-gray-600 italic">
                        {question.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const currentQ = questions[currentQuestion]
  const selectedAnswer = selectedAnswers[currentQuestion]

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <HelpCircle className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Knowledge Quiz</h2>
        </div>
        <div className="text-sm text-gray-600">
          Question {currentQuestion + 1} of {totalQuestions}
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div
          className="h-2 rounded-full cognify-gradient"
          style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          {currentQ.question}
        </h3>

        {/* Options */}
        <div className="space-y-3">
          {currentQ.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              className={`w-full text-left p-4 rounded-lg border transition-colors ${
                selectedAnswer === index
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  selectedAnswer === index
                    ? 'border-purple-500 bg-purple-500'
                    : 'border-gray-300'
                }`}>
                  {selectedAnswer === index && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <span>{option}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        
        <button
          onClick={handleNext}
          disabled={selectedAnswer === undefined}
          className="cognify-gradient text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {currentQuestion === totalQuestions - 1 ? 'Finish Quiz' : 'Next Question'}
        </button>
      </div>
    </div>
  )
}
