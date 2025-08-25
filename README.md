# Cognify - Personalized Learning. Simplified.

An AI-powered personalized learning assistant that helps students master difficult topics through custom study guides, interactive quizzes, mind maps, and curated recommendations.

## 🚀 Features

- **🔐 Firebase Authentication** - Secure user registration and login
- **📚 Learning Spaces** - Organize topics in dedicated workspaces
- **📄 Content Upload** - Support for text and PDF materials
- **🧠 AI-Powered Learning Tools**:
  - Custom study summaries
  - Interactive quizzes with instant feedback
  - Visual mind maps
  - Curated resource recommendations
- **📊 Progress Tracking** - Monitor learning progress across all spaces
- **🎨 Modern UI** - Beautiful, responsive design with TailwindCSS

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 + React + TypeScript
- **Styling**: TailwindCSS + shadcn/ui components
- **Backend**: Next.js API routes
- **Authentication**: Firebase Auth
- **Storage**: Browser localStorage (no database needed)
- **AI**: GroqAPI for content generation
- **Visualization**: D3.js for mind maps

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js 18+ installed
- A Firebase project set up
- A GroqAPI key

## ⚙️ Setup Instructions

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd cognifyai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Go to **Authentication** → **Sign-in method** and enable:
   - Email/Password authentication
4. Get your Firebase config from **Project Settings** → **General** → **Your apps**

### 4. Set up GroqAPI

1. Visit [GroqAPI](https://groq.com/) 
2. Sign up and get your API key

### 5. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Groq API Key
GROQ_API_KEY=your_groq_api_key_here
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎯 Usage

1. **Sign Up**: Create a new account or sign in
2. **Create Learning Space**: Click "Create New Space" on the dashboard
3. **Upload Material**: Add text content or upload PDF files
4. **AI Processing**: Wait for AI to generate learning resources
5. **Study**: Use the tabs to access summaries, quizzes, mind maps, and recommendations
6. **Track Progress**: Monitor your learning journey on the dashboard

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes for AI generation
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Main dashboard
│   └── learning-space/    # Individual learning spaces
├── components/            # Reusable React components
├── lib/                   # Utility functions and configurations
├── types/                 # TypeScript type definitions
└── globals.css           # Global styles
```

## 🔧 Key Components

- **AuthProvider**: Manages authentication state
- **LearningSpaceCard**: Displays learning space previews
- **CreateLearningSpaceDialog**: Modal for creating new spaces
- **SummaryTab**: AI-generated study summaries
- **QuizTab**: Interactive quiz interface
- **MindMapTab**: Visual concept mapping with D3.js
- **RecommendationsTab**: Curated learning resources

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Heroku

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you have questions or need help:
1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🎉 Acknowledgments

- Firebase for authentication services
- GroqAPI for AI capabilities
- Vercel for hosting platform
- shadcn/ui for beautiful components
- D3.js for data visualization

---

**Cognify** - Transform your learning experience with AI-powered personalized education! 🧠✨
