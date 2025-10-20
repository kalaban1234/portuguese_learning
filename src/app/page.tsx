"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SignedIn, SignedOut } from "@clerk/nextjs"
import { BookOpen, Brain, Zap, Target, TrendingUp, Sparkles } from "lucide-react"
import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 lg:py-24 text-center">
        <div className="max-w-5xl mx-auto">
          {/* Icon */}
          <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-emerald-500 to-yellow-500 rounded-2xl flex items-center justify-center shadow-xl transform rotate-3 hover:rotate-6 transition-transform">
            <BookOpen className="w-12 h-12 text-white" />
          </div>
          
          {/* Title */}
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Master Portuguese with
            <span className="block bg-gradient-to-r from-emerald-600 to-yellow-600 dark:from-emerald-400 dark:to-yellow-400 bg-clip-text text-transparent">
              Flashcards
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Learn Portuguese vocabulary the smart way. Create custom flashcard decks, track your progress, and achieve fluency faster.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <SignedOut>
              <Link href="/sign-up">
                <Button size="lg" className="px-8 py-6 text-lg font-semibold bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg hover:shadow-xl transition-all">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg font-semibold">
                  Sign In
                </Button>
              </Link>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard">
                <Button size="lg" className="px-8 py-6 text-lg font-semibold bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg hover:shadow-xl transition-all">
                  Go to Dashboard
                </Button>
              </Link>
            </SignedIn>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mt-16 pt-16 border-t border-gray-200 dark:border-gray-700">
            <div>
              <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">1000+</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Learners</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">50k+</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Flashcards Created</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">95%</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Why Choose Our Platform?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Everything you need to master Portuguese vocabulary efficiently and effectively
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Feature 1 */}
          <Card className="p-6 border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
            <CardHeader>
              <div className="w-14 h-14 mb-4 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Smart Learning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                AI-powered spaced repetition helps you remember words when you're about to forget them
              </p>
            </CardContent>
          </Card>

          {/* Feature 2 */}
          <Card className="p-6 border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
            <CardHeader>
              <div className="w-14 h-14 mb-4 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Custom Decks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Create personalized flashcard decks tailored to your learning goals and interests
              </p>
            </CardContent>
          </Card>

          {/* Feature 3 */}
          <Card className="p-6 border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
            <CardHeader>
              <div className="w-14 h-14 mb-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Track Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Monitor your learning journey with detailed statistics and progress insights
              </p>
            </CardContent>
          </Card>

          {/* Feature 4 */}
          <Card className="p-6 border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
            <CardHeader>
              <div className="w-14 h-14 mb-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Quick & Easy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Study anywhere, anytime with our fast and intuitive flashcard interface
              </p>
            </CardContent>
          </Card>

          {/* Feature 5 */}
          <Card className="p-6 border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
            <CardHeader>
              <div className="w-14 h-14 mb-4 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                <Target className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Goal Focused
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Set learning goals and stay motivated with achievement milestones
              </p>
            </CardContent>
          </Card>

          {/* Feature 6 */}
          <Card className="p-6 border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
            <CardHeader>
              <div className="w-14 h-14 mb-4 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                Rich Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Add context, examples, and notes to make your flashcards more memorable
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-br from-emerald-600 to-yellow-600 rounded-3xl p-12 shadow-2xl">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Learning?
          </h2>
          <p className="text-xl text-emerald-50 mb-8 max-w-2xl mx-auto">
            Join thousands of learners mastering Portuguese with our proven flashcard system
          </p>
          <SignedOut>
            <Link href="/sign-up">
              <Button size="lg" className="px-10 py-6 text-lg font-semibold bg-white text-emerald-700 hover:bg-gray-100 shadow-lg hover:shadow-xl transition-all">
                Start Learning Today
              </Button>
            </Link>
          </SignedOut>
          <SignedIn>
            <Link href="/dashboard">
              <Button size="lg" className="px-10 py-6 text-lg font-semibold bg-white text-emerald-700 hover:bg-gray-100 shadow-lg hover:shadow-xl transition-all">
                Go to Your Decks
              </Button>
            </Link>
          </SignedIn>
        </div>
      </div>
    </div>
  )
}