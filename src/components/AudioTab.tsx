import { LearningSpace } from '@/types'
import { Headphones, Loader2, Volume2, Download, Play, Pause, Square, Zap, Clock } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

interface AudioTabProps {
  learningSpace: LearningSpace
  loading: boolean
}

export default function AudioTab({ learningSpace, loading }: AudioTabProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speakingSpeed, setSpeakingSpeed] = useState(1)
  const [selectedVoice, setSelectedVoice] = useState('')
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])
  const [status, setStatus] = useState('Ready to play audio overview')
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    // Load available voices
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      setAvailableVoices(voices)
      // Set default voice to Microsoft David if available, otherwise first English voice
      const defaultVoice = voices.find(voice => 
        voice.name.includes('Microsoft David') || 
        (voice.lang.startsWith('en') && voice.name.includes('David'))
      ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0]
      
      if (defaultVoice) {
        setSelectedVoice(defaultVoice.name)
      }
    }

    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices

    return () => {
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [])

  const getAudioText = () => {
    if (learningSpace.aiContent?.summary) {
      return learningSpace.aiContent.summary
    }
    return learningSpace.materials.text || 'No content available for audio playback.'
  }

  const calculateDuration = (text: string, speed: number) => {
    // Rough estimation: average speaking rate is 150 words per minute
    const words = text.split(' ').length
    const minutes = words / (150 * speed)
    return Math.round(minutes * 60) // Convert to seconds
  }

  const handlePlay = () => {
    if (isPlaying && isPaused) {
      // Resume playback
      window.speechSynthesis.resume()
      setIsPaused(false)
      setStatus('Playing audio overview')
      return
    }

    // Stop any existing playback
    window.speechSynthesis.cancel()

    const text = getAudioText()
    const utterance = new SpeechSynthesisUtterance(text)
    
    // Set voice
    const voice = availableVoices.find(v => v.name === selectedVoice)
    if (voice) {
      utterance.voice = voice
    }
    
    // Set properties
    utterance.rate = speakingSpeed
    utterance.pitch = 1
    utterance.volume = 1

    // Event handlers
    utterance.onstart = () => {
      setIsPlaying(true)
      setIsPaused(false)
      setStatus('Playing audio overview')
      setCurrentTime(0)
      setDuration(calculateDuration(text, speakingSpeed))
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setIsPaused(false)
      setStatus('Audio playback completed')
      setCurrentTime(0)
    }

    utterance.onpause = () => {
      setIsPaused(true)
      setStatus('Audio paused')
    }

    utterance.onresume = () => {
      setIsPaused(false)
      setStatus('Playing audio overview')
    }

    // Start playback
    window.speechSynthesis.speak(utterance)
    utteranceRef.current = utterance

    // Update time periodically
    const timeInterval = setInterval(() => {
      if (isPlaying && !isPaused) {
        setCurrentTime(prev => {
          const newTime = prev + 1
          if (newTime >= duration) {
            clearInterval(timeInterval)
            return duration
          }
          return newTime
        })
      }
    }, 1000)
  }

  const handlePause = () => {
    if (isPlaying) {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setStatus('Audio paused')
    }
  }

  const handleStop = () => {
    window.speechSynthesis.cancel()
    setIsPlaying(false)
    setIsPaused(false)
    setStatus('Ready to play audio overview')
    setCurrentTime(0)
  }

  const handleSpeedChange = (speed: number) => {
    setSpeakingSpeed(speed)
    if (isPlaying) {
      // Restart with new speed
      handleStop()
      setTimeout(() => handlePlay(), 100)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Generating your audio overview...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 mb-6">
        <Headphones className="h-6 w-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-900">Audio Overview</h2>
      </div>

      {/* AI-Generated Audio Summary Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI-Generated Audio Summary</h3>
        
        {/* Audio Player Controls */}
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={handlePlay}
            disabled={!isPlaying && isPaused}
            className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 disabled:opacity-50"
          >
            <Play className="h-5 w-5" />
          </button>
          
          <button
            onClick={handlePause}
            disabled={!isPlaying || isPaused}
            className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center text-white hover:bg-gray-700 disabled:opacity-50"
          >
            <Pause className="h-5 w-5" />
          </button>
          
          <button
            onClick={handleStop}
            disabled={!isPlaying && !isPaused}
            className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-700 disabled:opacity-50"
          >
            <Square className="h-5 w-5" />
          </button>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm text-gray-600">{formatTime(currentTime)}</span>
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                />
              </div>
              <span className="text-sm text-gray-600">{formatTime(duration)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Volume2 className="h-5 w-5 text-gray-600" />
            <div className="w-20 bg-purple-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full w-3/4" />
            </div>
          </div>
        </div>

        {/* Speaking Speed Control */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Speaking Speed: {speakingSpeed}x
          </label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.25"
            value={speakingSpeed}
            onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0.5x</span>
            <span>1x</span>
            <span>1.5x</span>
            <span>2x</span>
          </div>
        </div>

        {/* Status Message */}
        <p className="text-sm text-gray-600 mb-4">{status}</p>

        {/* Voice Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Voice Selection
          </label>
          <select
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            {availableVoices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} - {voice.lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Feature Highlight Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Headphones className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold text-gray-900">Listen on the Go</h4>
          </div>
          <p className="text-gray-600 text-sm">
            Use the audio controls to listen to your study material while multitasking.
          </p>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Volume2 className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold text-gray-900">Multiple Voices</h4>
          </div>
          <p className="text-gray-600 text-sm">
            Choose from different AI voices and adjust speaking speed to match your preferences.
          </p>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold text-gray-900">Real-time Generation</h4>
          </div>
          <p className="text-gray-600 text-sm">
            Audio is generated in real-time using your browser's text-to-speech engine.
          </p>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold text-gray-900">Smart Summaries</h4>
          </div>
          <p className="text-gray-600 text-sm">
            AI-optimized audio focuses on key concepts and important details from your content.
          </p>
        </div>
      </div>
    </div>
  )
}
