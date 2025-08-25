'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { 
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { User } from '@/types'

interface AuthContextType {
  user: User | null
  firebaseUser: FirebaseUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, displayName?: string) => Promise<void>
  logout: () => Promise<void>
  updateUserProfile: (updates: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFirebaseUser(firebaseUser)
      
      if (firebaseUser) {
        // Create user object from Firebase user
        const userData: User = {
          uid: firebaseUser.uid,
          email: firebaseUser.email!,
          displayName: firebaseUser.displayName || undefined,
          goals: '', // Will be stored in localStorage
          level: 'beginner', // Will be stored in localStorage
        }

        // Load additional user data from localStorage
        const savedUserData = localStorage.getItem(`user_${firebaseUser.uid}`)
        if (savedUserData) {
          const parsed = JSON.parse(savedUserData)
          userData.goals = parsed.goals || ''
          userData.level = parsed.level || 'beginner'
        }

        setUser(userData)
      } else {
        setUser(null)
      }
      
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (email: string, password: string, displayName?: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    
    if (displayName) {
      await updateProfile(userCredential.user, { displayName })
    }

    // Save initial user data to localStorage
    const userData = {
      goals: '',
      level: 'beginner',
      displayName: displayName || '',
    }
    localStorage.setItem(`user_${userCredential.user.uid}`, JSON.stringify(userData))
  }

  const logout = async () => {
    await signOut(auth)
  }

  const updateUserProfile = async (updates: Partial<User>) => {
    if (!user) return

    // Update Firebase profile if displayName is being updated
    if (updates.displayName !== undefined && firebaseUser) {
      await updateProfile(firebaseUser, { displayName: updates.displayName })
    }

    // Update localStorage
    const savedUserData = localStorage.getItem(`user_${user.uid}`)
    const currentData = savedUserData ? JSON.parse(savedUserData) : {}
    const updatedData = { ...currentData, ...updates }
    localStorage.setItem(`user_${user.uid}`, JSON.stringify(updatedData))

    // Update local state
    setUser(prev => prev ? { ...prev, ...updates } : null)
  }

  const value: AuthContextType = {
    user,
    firebaseUser,
    loading,
    signIn,
    signUp,
    logout,
    updateUserProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}