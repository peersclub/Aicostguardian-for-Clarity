import React from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Sparkles, Send, Zap } from 'lucide-react'
import { OrganizationLogo, getOrganizationWelcomeMessage } from './organization-logos'
import { cn } from '@/lib/utils'

interface ThreadEmptyStateProps {
  organizationName?: string
  userName?: string
  onQuickStart?: (message: string) => void
  className?: string
}

export function ThreadEmptyState({
  organizationName = 'AI Cost Guardian',
  userName,
  onQuickStart,
  className
}: ThreadEmptyStateProps) {
  const welcomeInfo = getOrganizationWelcomeMessage(organizationName)

  const quickStartPrompts = [
    "Help me draft a professional email",
    "Assist with document analysis"
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={cn(
        "flex flex-col items-center justify-center min-h-[60vh] px-8 text-center",
        className
      )}
    >
      {/* Organization Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-8"
      >
        <OrganizationLogo
          organizationName={organizationName}
          size="xl"
          className="mb-4"
        />

        {/* Decorative elements */}
        <div className="relative">
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.1, 1]
            }}
            transition={{
              rotate: { duration: 20, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute -top-12 -right-8 w-6 h-6 text-indigo-400 opacity-60"
          >
            <Sparkles className="w-6 h-6" />
          </motion.div>

          <motion.div
            animate={{
              y: [-5, 5, -5],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute -top-8 -left-6 w-4 h-4 text-purple-400 opacity-40"
          >
            <Zap className="w-4 h-4" />
          </motion.div>
        </div>
      </motion.div>

      {/* Welcome Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="max-w-2xl"
      >
        <h1 className="text-3xl font-bold text-white mb-2">
          {welcomeInfo.title}
        </h1>

        <p className="text-lg text-gray-400 mb-2">
          {welcomeInfo.subtitle}
        </p>

        {userName && (
          <p className="text-gray-500 mb-12">
            Hello {userName}, ready to start?
          </p>
        )}

        {/* Quick Start Actions */}
        {onQuickStart && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="space-y-3"
          >
            <div className="flex gap-3 justify-center">
              {quickStartPrompts.map((prompt, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + index * 0.1, duration: 0.3 }}
                >
                  <button
                    className="prompt-suggestion-card h-auto px-6 py-3 text-left bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 hover:border-indigo-400/50 transition-all duration-200 group rounded-lg"
                    onClick={() => onQuickStart(prompt)}
                  >
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-gray-400 group-hover:text-indigo-300 flex-shrink-0 transition-colors" />
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors whitespace-nowrap">
                        {prompt}
                      </span>
                    </div>
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.5 }}
          className="mt-8"
        >
          <p className="text-sm text-gray-500">
            Start typing below
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}