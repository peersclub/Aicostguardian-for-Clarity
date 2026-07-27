'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import {
  AlertCircle, CheckCircle, XCircle, Info, Loader2,
  AlertTriangle
} from 'lucide-react'
import {
  DashboardSkeleton,
  CardSkeleton,
  ChartSkeleton,
  TableSkeleton,
  ListSkeleton,
  StatsSkeleton,
  SpinnerLoader,
  LoadingOverlay
} from '@/components/shared/LoadingStates'

interface ShowcaseProps {
  darkMode: boolean
}

export function FeedbackShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-12">
      <AlertShowcase darkMode={darkMode} />
      <ProgressShowcase darkMode={darkMode} />
      <SkeletonShowcase darkMode={darkMode} />
      <LoadingShowcase darkMode={darkMode} />
    </div>
  )
}

// Alert Showcase
function AlertShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Alert Variants
        </h3>
        <div className="space-y-4">
          {/* Default Alert */}
          <Alert className={cn(
            darkMode
              ? "bg-gray-800/50 border-gray-200 dark:border-gray-700 text-gray-100"
              : "bg-white border-gray-200 text-gray-900"
          )}>
            <Info className="h-4 w-4" />
            <AlertTitle>Information</AlertTitle>
            <AlertDescription>
              This is a default alert with general information for the user.
            </AlertDescription>
          </Alert>

          {/* Success Alert */}
          <Alert
            variant="success"
            className={cn(
              darkMode
                ? "bg-green-900/20 border-green-700 text-green-400"
                : "bg-green-50 border-green-200 text-green-800"
            )}
          >
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>
              Your changes have been saved successfully!
            </AlertDescription>
          </Alert>

          {/* Warning Alert */}
          <Alert
            variant="warning"
            className={cn(
              darkMode
                ? "bg-yellow-900/20 border-yellow-700 text-yellow-400"
                : "bg-yellow-50 border-yellow-200 text-yellow-800"
            )}
          >
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Warning</AlertTitle>
            <AlertDescription>
              You are approaching your usage limit for this month.
            </AlertDescription>
          </Alert>

          {/* Destructive Alert */}
          <Alert
            variant="destructive"
            className={cn(
              darkMode
                ? "bg-red-900/20 border-red-700 text-red-400"
                : "bg-red-50 border-red-200 text-red-800"
            )}
          >
            <XCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to connect to the API. Please check your API key.
            </AlertDescription>
          </Alert>
        </div>
      </div>

      {/* Compact Alerts */}
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Compact Alerts
        </h3>
        <div className="space-y-3">
          <Alert className={cn(
            "py-2",
            darkMode
              ? "bg-blue-900/20 border-blue-700 text-blue-400"
              : "bg-blue-50 border-blue-200 text-blue-800"
          )}>
            <AlertDescription className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              Quick info message without a title
            </AlertDescription>
          </Alert>

          <Alert className={cn(
            "py-2",
            darkMode
              ? "bg-green-900/20 border-green-700 text-green-400"
              : "bg-green-50 border-green-200 text-green-800"
          )}>
            <AlertDescription className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Operation completed successfully
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  )
}

// Progress Showcase
function ProgressShowcase({ darkMode }: ShowcaseProps) {
  const [progress, setProgress] = useState(45)
  const [autoProgress, setAutoProgress] = useState(0)

  React.useEffect(() => {
    const timer = setInterval(() => {
      setAutoProgress((prev) => (prev >= 100 ? 0 : prev + 10))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Progress Bars
        </h3>
        <div className="space-y-6">
          {/* Static Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                Upload Progress
              </span>
              <span className={cn(darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500")}>
                {progress}%
              </span>
            </div>
            <Progress
              value={progress}
              className={cn(
                "h-2",
                darkMode ? "bg-gray-800" : "bg-gray-200"
              )}
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setProgress(Math.max(0, progress - 10))}
                className={cn(
                  "px-3 py-1 text-xs rounded-md transition-colors",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 text-white hover:bg-gray-700"
                    : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                )}
              >
                -10%
              </button>
              <button
                onClick={() => setProgress(Math.min(100, progress + 10))}
                className={cn(
                  "px-3 py-1 text-xs rounded-md transition-colors",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 text-white hover:bg-gray-700"
                    : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                )}
              >
                +10%
              </button>
            </div>
          </div>

          {/* Auto Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                Auto Progress
              </span>
              <span className={cn(darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500")}>
                {autoProgress}%
              </span>
            </div>
            <Progress
              value={autoProgress}
              className={cn(
                "h-2",
                darkMode ? "bg-gray-800" : "bg-gray-200"
              )}
            />
          </div>

          {/* Different Sizes */}
          <div className="space-y-3">
            <div className="space-y-1">
              <span className={cn(
                "text-xs",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Small (h-1)
              </span>
              <Progress
                value={65}
                className={cn(
                  "h-1",
                  darkMode ? "bg-gray-800" : "bg-gray-200"
                )}
              />
            </div>
            <div className="space-y-1">
              <span className={cn(
                "text-xs",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Medium (h-2)
              </span>
              <Progress
                value={75}
                className={cn(
                  "h-2",
                  darkMode ? "bg-gray-800" : "bg-gray-200"
                )}
              />
            </div>
            <div className="space-y-1">
              <span className={cn(
                "text-xs",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Large (h-4)
              </span>
              <Progress
                value={85}
                className={cn(
                  "h-4",
                  darkMode ? "bg-gray-800" : "bg-gray-200"
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Skeleton Showcase
function SkeletonShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Skeleton Loaders
        </h3>
        <div className="space-y-8">
          {/* Card Skeleton */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Card Skeleton
            </h4>
            <CardSkeleton className={cn(
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )} />
          </div>

          {/* Stats Skeleton */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Stats Skeleton
            </h4>
            <StatsSkeleton />
          </div>

          {/* List Skeleton */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              List Skeleton
            </h4>
            <ListSkeleton items={3} />
          </div>

          {/* Table Skeleton */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Table Skeleton
            </h4>
            <TableSkeleton rows={3} columns={4} />
          </div>

          {/* Chart Skeleton */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Chart Skeleton
            </h4>
            <ChartSkeleton height="h-48" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Loading Showcase
function LoadingShowcase({ darkMode }: ShowcaseProps) {
  const [showOverlay, setShowOverlay] = useState(false)

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Loading Spinners
        </h3>
        <div className="space-y-6">
          {/* Spinner Sizes */}
          <div className="flex items-center gap-6">
            <div className="text-center">
              <SpinnerLoader size="sm" />
              <p className={cn(
                "text-xs mt-2",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Small
              </p>
            </div>
            <div className="text-center">
              <SpinnerLoader size="md" />
              <p className={cn(
                "text-xs mt-2",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Medium
              </p>
            </div>
            <div className="text-center">
              <SpinnerLoader size="lg" />
              <p className={cn(
                "text-xs mt-2",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Large
              </p>
            </div>
          </div>

          {/* Loading with Text */}
          <div className={cn(
            "flex items-center gap-3 p-4 rounded-lg border",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
            <span className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
              Loading data...
            </span>
          </div>

          {/* Loading Overlay Demo */}
          <div>
            <button
              onClick={() => setShowOverlay(!showOverlay)}
              className={cn(
                "px-4 py-2 rounded-lg transition-colors mb-4",
                darkMode
                  ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                  : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
              )}
            >
              {showOverlay ? 'Hide' : 'Show'} Loading Overlay
            </button>

            <LoadingOverlay isLoading={showOverlay} message="Processing your request...">
              <div className={cn(
                "p-8 rounded-lg border",
                darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <h4 className={cn(
                  "font-semibold mb-2",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Content Area
                </h4>
                <p className={cn(darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600")}>
                  This content will be overlaid with a loading spinner when active.
                </p>
              </div>
            </LoadingOverlay>
          </div>
        </div>
      </div>
    </div>
  )
}
