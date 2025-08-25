import Link from 'next/link'
import { Brain, BookOpen, Zap, Target, Users, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-purple-600" />
            <span className="text-2xl font-bold cognify-text-gradient">Cognify</span>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="#features" className="text-gray-600 hover:text-purple-600 transition-colors">
              Features
            </Link>
            <Link href="#how-it-works" className="text-gray-600 hover:text-purple-600 transition-colors">
              How it Works
            </Link>
            <Link href="/auth/login" className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            <span className="cognify-text-gradient">Personalized Learning.</span>
            <br />
            Simplified.
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Transform any difficult topic into an engaging learning experience with AI-powered study guides, 
            interactive quizzes, mind maps, and personalized recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/auth/signup" 
              className="cognify-gradient text-white px-8 py-4 rounded-lg font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center"
            >
              Start Learning Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link 
              href="/auth/login" 
              className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Master Any Topic
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Upload your study material and let Cognify create a complete learning ecosystem tailored just for you.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="cognify-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Custom Study Guides</h3>
              <p className="text-gray-600">AI-generated summaries that break down complex topics into digestible, structured content.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="cognify-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Interactive Quizzes</h3>
              <p className="text-gray-600">Test your knowledge with personalized quizzes and get instant feedback on your progress.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="cognify-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Visual Mind Maps</h3>
              <p className="text-gray-600">Understand connections between concepts with interactive mind maps and visual learning aids.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="cognify-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Audio Overviews</h3>
              <p className="text-gray-600">Listen to AI-generated audio summaries perfect for on-the-go learning and review.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="cognify-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Smart Recommendations</h3>
              <p className="text-gray-600">Discover curated resources from across the web to deepen your understanding.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="cognify-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Learning Spaces</h3>
              <p className="text-gray-600">Organize multiple topics in dedicated workspaces with progress tracking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How Cognify Works
            </h2>
            <p className="text-xl text-gray-600">Simple steps to transform your learning experience</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-600 font-bold text-xl">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Upload Your Material</h3>
              <p className="text-gray-600">Upload PDFs, text, or paste content about any topic you want to learn.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-cyan-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-cyan-600 font-bold text-xl">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Processes Content</h3>
              <p className="text-gray-600">Our AI analyzes your material and creates personalized learning resources.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 font-bold text-xl">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Learn & Master</h3>
              <p className="text-gray-600">Study with custom guides, take quizzes, and track your progress to mastery.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cognify-gradient py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of students who are already learning smarter, not harder with Cognify.
          </p>
          <Link 
            href="/auth/signup" 
            className="bg-white text-purple-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center"
          >
            Get Started for Free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Brain className="h-6 w-6" />
            <span className="text-xl font-bold">Cognify</span>
          </div>
          <p className="text-gray-400">Personalized Learning. Simplified.</p>
          <p className="text-gray-500 text-sm mt-2">© 2024 Cognify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
