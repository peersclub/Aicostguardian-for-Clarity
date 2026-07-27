'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Sparkles, Heart, Zap, TrendingUp, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ShowcaseProps {
  darkMode: boolean
}

// Main Animations Showcase
export function AnimationsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-16">
      <TailwindAnimationsShowcase darkMode={darkMode} />
      <CustomAnimationsShowcase darkMode={darkMode} />
      <FramerMotionShowcase darkMode={darkMode} />
      <LoadingStatesShowcase darkMode={darkMode} />
      <TransitionShowcase darkMode={darkMode} />
      <MicroInteractionsShowcase darkMode={darkMode} />
    </div>
  )
}

// Tailwind Built-in Animations
function TailwindAnimationsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Tailwind Animations
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Built-in animation utilities from Tailwind CSS
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Spin */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <Loader2 className={cn(
            "w-12 h-12 animate-spin",
            darkMode ? "text-purple-400" : "text-purple-600"
          )} />
          <div className="text-center">
            <div className={cn(
              "text-sm font-semibold mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Spin
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-spin
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              Loading indicators
            </p>
          </div>
        </div>

        {/* Pulse */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className="w-16 h-16 rounded-full bg-purple-600 animate-pulse" />
          <div className="text-center">
            <div className={cn(
              "text-sm font-semibold mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Pulse
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-pulse
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              Skeleton loaders
            </p>
          </div>
        </div>

        {/* Bounce */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className={cn(
            "w-12 h-12 rounded-full animate-bounce",
            "bg-gradient-to-r from-purple-600 to-pink-600"
          )} />
          <div className="text-center">
            <div className={cn(
              "text-sm font-semibold mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Bounce
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-bounce
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              Attention seekers
            </p>
          </div>
        </div>

        {/* Ping */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <span className="relative flex h-12 w-12">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-12 w-12 bg-purple-500"></span>
          </span>
          <div className="text-center">
            <div className={cn(
              "text-sm font-semibold mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Ping
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-ping
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              Notifications, alerts
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

// Custom Animations
function CustomAnimationsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Custom Animations
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Custom keyframe animations defined in globals.css
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Blob Animation */}
        <div className={cn(
          "relative p-8 rounded-lg border overflow-hidden h-64",
          darkMode ? "bg-gray-900/50 border-gray-200 dark:border-gray-700" : "bg-gray-50 border-gray-200"
        )}>
          <div className="absolute top-10 left-10 w-32 h-32 bg-purple-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob" />
          <div className="absolute top-10 right-10 w-32 h-32 bg-pink-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000" />
          <div className="absolute bottom-10 left-1/2 w-32 h-32 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000" />
          <div className={cn(
            "relative text-center",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <div className="text-sm font-semibold mb-1">Blob Animation</div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-white text-gray-600"
            )}>
              animate-blob
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Hero backgrounds
            </p>
          </div>
        </div>

        {/* Shimmer Animation */}
        <div className={cn(
          "p-8 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className={cn(
            "relative overflow-hidden rounded-lg h-32",
            darkMode ? "bg-gray-700" : "bg-gray-200"
          )}>
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>
          <div className="text-center mt-4">
            <div className={cn(
              "text-sm font-semibold mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Shimmer
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-shimmer
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              Loading skeletons
            </p>
          </div>
        </div>

        {/* Float Animation */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <Sparkles className={cn(
            "w-16 h-16 float-animation",
            darkMode ? "text-purple-400" : "text-purple-600"
          )} />
          <div className="text-center mt-4">
            <div className={cn(
              "text-sm font-semibold mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Float
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              float-animation
            </code>
            <p className={cn(
              "text-xs mt-2",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              Floating elements
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

// Framer Motion
function FramerMotionShowcase({ darkMode }: ShowcaseProps) {
  const [isVisible, setIsVisible] = useState(true)

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Framer Motion Animations
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Advanced animations using Framer Motion library
        </p>
      </div>

      <div className="space-y-6">
        {/* Fade In */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className="flex items-center justify-between mb-4">
            <h4 className={cn(
              "text-sm font-medium",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Fade In
            </h4>
            <button
              onClick={() => setIsVisible(!isVisible)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                darkMode
                  ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                  : "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
              )}
            >
              Toggle
            </button>
          </div>
          <AnimatePresence>
            {isVisible && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "p-6 rounded-lg",
                  darkMode ? "bg-gray-700" : "bg-gray-100"
                )}
              >
                <p className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                  This content fades in and out smoothly
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Slide In */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Slide In Variants
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className={cn(
                "p-4 rounded-lg",
                darkMode ? "bg-gray-700" : "bg-gray-100"
              )}
            >
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
              )}>
                Slide from left
              </p>
            </motion.div>
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className={cn(
                "p-4 rounded-lg",
                darkMode ? "bg-gray-700" : "bg-gray-100"
              )}
            >
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
              )}>
                Slide from right
              </p>
            </motion.div>
          </div>
        </div>

        {/* Scale & Rotate */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Interactive Animations
          </h4>
          <div className="flex items-center gap-6 flex-wrap">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={cn(
                "px-6 py-3 rounded-lg font-medium",
                "bg-gradient-to-r from-purple-600 to-pink-600 text-gray-900 dark:text-white"
              )}
            >
              Scale on Hover
            </motion.button>
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="cursor-pointer"
            >
              <Sparkles className={cn(
                "w-12 h-12",
                darkMode ? "text-purple-400" : "text-purple-600"
              )} />
            </motion.div>
            <motion.button
              whileHover={{ y: -4 }}
              className={cn(
                "px-6 py-3 rounded-lg font-medium",
                darkMode
                  ? "bg-gray-700 text-white hover:bg-gray-600"
                  : "bg-gray-200 text-gray-900 hover:bg-gray-300"
              )}
            >
              Lift on Hover
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  )
}

// Loading States
function LoadingStatesShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Loading States
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Various loading indicators and progress patterns
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Spinner */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <Loader2 className={cn(
            "w-10 h-10 animate-spin",
            darkMode ? "text-purple-400" : "text-purple-600"
          )} />
          <div className={cn(
            "text-sm",
            darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
          )}>
            Loading...
          </div>
        </div>

        {/* Dots */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-3 h-3 rounded-full animate-bounce",
              darkMode ? "bg-purple-400" : "bg-purple-600"
            )} />
            <div className={cn(
              "w-3 h-3 rounded-full animate-bounce animation-delay-2000",
              darkMode ? "bg-purple-400" : "bg-purple-600"
            )} />
            <div className={cn(
              "w-3 h-3 rounded-full animate-bounce animation-delay-4000",
              darkMode ? "bg-purple-400" : "bg-purple-600"
            )} />
          </div>
          <div className={cn(
            "text-sm",
            darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
          )}>
            Processing...
          </div>
        </div>

        {/* Progress Bar */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className={cn(
            "w-full h-2 rounded-full overflow-hidden",
            darkMode ? "bg-gray-700" : "bg-gray-200"
          )}>
            <motion.div
              className="h-full bg-gradient-to-r from-purple-600 to-pink-600"
              initial={{ width: 0 }}
              animate={{ width: "75%" }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
          <div className={cn(
            "text-sm text-center",
            darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
          )}>
            75% Complete
          </div>
        </div>

        {/* Skeleton */}
        <div className={cn(
          "p-8 rounded-lg border space-y-3",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className={cn(
            "h-4 rounded animate-pulse",
            darkMode ? "bg-gray-700" : "bg-gray-200"
          )} />
          <div className={cn(
            "h-4 rounded animate-pulse w-3/4",
            darkMode ? "bg-gray-700" : "bg-gray-200"
          )} />
          <div className={cn(
            "h-4 rounded animate-pulse w-1/2",
            darkMode ? "bg-gray-700" : "bg-gray-200"
          )} />
        </div>

        {/* Pulse Circle */}
        <div className={cn(
          "p-8 rounded-lg border flex items-center justify-center",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className="pulse-glow w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600" />
        </div>

        {/* Shimmer Card */}
        <div className={cn(
          "p-8 rounded-lg border overflow-hidden relative",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className="space-y-3">
            <div className={cn(
              "h-12 w-12 rounded-full",
              darkMode ? "bg-gray-700" : "bg-gray-200"
            )} />
            <div className={cn(
              "h-4 rounded",
              darkMode ? "bg-gray-700" : "bg-gray-200"
            )} />
            <div className={cn(
              "h-4 rounded w-2/3",
              darkMode ? "bg-gray-700" : "bg-gray-200"
            )} />
          </div>
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      </div>
    </section>
  )
}

// Transitions
function TransitionShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Transitions
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Smooth transition effects for state changes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fade */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Fade Transition
          </h4>
          <div className={cn(
            "p-4 rounded-lg transition-opacity duration-300 hover:opacity-50",
            darkMode ? "bg-gray-700" : "bg-gray-100"
          )}>
            <p className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
              Hover to fade
            </p>
          </div>
        </div>

        {/* Transform */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Transform Transition
          </h4>
          <div className={cn(
            "p-4 rounded-lg transition-transform duration-300 hover:scale-105 hover:-translate-y-1",
            darkMode ? "bg-gray-700" : "bg-gray-100"
          )}>
            <p className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
              Hover to scale & lift
            </p>
          </div>
        </div>

        {/* Color */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Color Transition
          </h4>
          <div className="p-4 rounded-lg bg-purple-600 hover:bg-pink-600 transition-colors duration-500">
            <p className="text-white">
              Hover to change color
            </p>
          </div>
        </div>

        {/* All Properties */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            All Properties
          </h4>
          <div className={cn(
            "p-4 rounded-lg transition-all duration-300 hover:shadow-2xl hover:scale-105",
            darkMode ? "bg-gray-700 hover:bg-purple-600" : "bg-gray-100 hover:bg-purple-600 hover:text-white"
          )}>
            <p>
              Hover for combined effect
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

// Micro-interactions
function MicroInteractionsShowcase({ darkMode }: ShowcaseProps) {
  const [liked, setLiked] = useState(false)
  const [checked, setChecked] = useState(false)

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Micro-interactions
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Subtle animations for user feedback and delight
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Like Button */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={() => setLiked(!liked)}
            className="focus:outline-none"
          >
            <motion.div
              animate={{ scale: liked ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 0.3 }}
            >
              <Heart
                className={cn(
                  "w-12 h-12 transition-colors",
                  liked ? "fill-red-500 text-red-500" : darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}
              />
            </motion.div>
          </motion.button>
          <div className={cn(
            "text-sm",
            darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
          )}>
            Click to like
          </div>
        </div>

        {/* Checkbox Animation */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setChecked(!checked)}
            className={cn(
              "w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-colors",
              checked
                ? "bg-purple-600 border-purple-600"
                : darkMode
                ? "border-gray-600"
                : "border-gray-300"
            )}
          >
            <AnimatePresence>
              {checked && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                >
                  <Check className="w-8 h-8 text-gray-900 dark:text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
          <div className={cn(
            "text-sm",
            darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
          )}>
            Click to check
          </div>
        </div>

        {/* Ripple Effect */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="relative overflow-hidden px-8 py-4 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium"
          >
            <motion.span
              className="absolute inset-0 bg-white"
              initial={{ scale: 0, opacity: 0.5 }}
              whileTap={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
            <span className="relative">Click me</span>
          </motion.button>
          <div className={cn(
            "text-sm",
            darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
          )}>
            Ripple effect
          </div>
        </div>
      </div>
    </section>
  )
}
