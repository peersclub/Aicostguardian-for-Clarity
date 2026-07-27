'use client'

import React from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ShowcaseProps {
  darkMode: boolean
}

// Main Colors Showcase
export function ColorsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-16">
      <BrandColorsShowcase darkMode={darkMode} />
      <GrayscalePaletteShowcase darkMode={darkMode} />
      <SemanticColorsShowcase darkMode={darkMode} />
      <GradientsShowcase darkMode={darkMode} />
      <TextColorsShowcase darkMode={darkMode} />
      <BackgroundEffectsShowcase darkMode={darkMode} />
    </div>
  )
}

// Brand Colors
function BrandColorsShowcase({ darkMode }: ShowcaseProps) {
  const brandColors = [
    { name: 'Primary Purple', class: 'bg-purple-600', hex: '#9333EA', usage: 'Primary actions, brand elements' },
    { name: 'Purple 500', class: 'bg-purple-500', hex: '#A855F7', usage: 'Hover states, secondary brand' },
    { name: 'Purple 700', class: 'bg-purple-700', hex: '#7E22CE', usage: 'Active states, dark accents' },
    { name: 'Pink 600', class: 'bg-pink-600', hex: '#DB2777', usage: 'Accent color, gradients' },
    { name: 'Pink 500', class: 'bg-pink-500', hex: '#EC4899', usage: 'Highlights, CTAs' },
    { name: 'Indigo 600', class: 'bg-indigo-600', hex: '#4F46E5', usage: 'Information, links' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Brand Colors
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Primary brand colors used throughout the application
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brandColors.map((color) => (
          <ColorCard key={color.name} color={color} darkMode={darkMode} />
        ))}
      </div>
    </section>
  )
}

// Grayscale Palette
function GrayscalePaletteShowcase({ darkMode }: ShowcaseProps) {
  const grayColors = [
    { name: 'Gray 50', class: 'bg-gray-50', hex: '#F9FAFB', text: 'text-gray-900' },
    { name: 'Gray 100', class: 'bg-gray-100', hex: '#F3F4F6', text: 'text-gray-900' },
    { name: 'Gray 200', class: 'bg-gray-200', hex: '#E5E7EB', text: 'text-gray-900' },
    { name: 'Gray 300', class: 'bg-gray-300', hex: '#D1D5DB', text: 'text-gray-900' },
    { name: 'Gray 400', class: 'bg-gray-400', hex: '#9CA3AF', text: 'text-gray-900' },
    { name: 'Gray 500', class: 'bg-gray-500', hex: '#6B7280', text: 'text-white' },
    { name: 'Gray 600', class: 'bg-gray-600', hex: '#4B5563', text: 'text-white' },
    { name: 'Gray 700', class: 'bg-gray-700', hex: '#374151', text: 'text-white' },
    { name: 'Gray 800', class: 'bg-gray-800', hex: '#1F2937', text: 'text-white' },
    { name: 'Gray 900', class: 'bg-gray-900', hex: '#111827', text: 'text-white' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Grayscale Palette
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Neutral colors for backgrounds, borders, and text
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-4">
        {grayColors.map((color) => (
          <div key={color.name} className="space-y-2">
            <div className={cn(
              "w-full h-24 rounded-lg shadow-sm border",
              color.class,
              darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
            )} />
            <div className={cn(
              "text-xs font-medium",
              darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
            )}>
              {color.name}
            </div>
            <div className={cn(
              "text-xs",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              {color.hex}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Semantic Colors
function SemanticColorsShowcase({ darkMode }: ShowcaseProps) {
  const semanticColors = [
    { name: 'Success', class: 'bg-green-600', hex: '#16A34A', usage: 'Successful actions, confirmations' },
    { name: 'Success Light', class: 'bg-green-100 text-green-800', hex: '#DCFCE7', usage: 'Success backgrounds' },
    { name: 'Error', class: 'bg-red-600', hex: '#DC2626', usage: 'Errors, destructive actions' },
    { name: 'Error Light', class: 'bg-red-100 text-red-800', hex: '#FEE2E2', usage: 'Error backgrounds' },
    { name: 'Warning', class: 'bg-yellow-600', hex: '#CA8A04', usage: 'Warnings, cautions' },
    { name: 'Warning Light', class: 'bg-yellow-100 text-yellow-800', hex: '#FEF3C7', usage: 'Warning backgrounds' },
    { name: 'Info', class: 'bg-blue-600', hex: '#2563EB', usage: 'Information, hints' },
    { name: 'Info Light', class: 'bg-blue-100 text-blue-800', hex: '#DBEAFE', usage: 'Info backgrounds' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Semantic Colors
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Colors with specific meanings and use cases
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {semanticColors.map((color) => (
          <div
            key={color.name}
            className={cn(
              "p-6 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
            )}
          >
            <div className={cn(
              "w-full h-32 rounded-lg mb-4 flex items-center justify-center",
              color.class
            )}>
              <span className={cn(
                "font-semibold text-lg",
                color.class.includes('text-') ? '' : 'text-white'
              )}>
                {color.name}
              </span>
            </div>
            <div className={cn(
              "text-sm font-medium mb-1",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {color.hex}
            </div>
            <div className={cn(
              "text-xs",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              {color.usage}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Gradients
function GradientsShowcase({ darkMode }: ShowcaseProps) {
  const gradients = [
    {
      name: 'Premium Purple',
      class: 'bg-gradient-to-r from-purple-600 to-pink-600',
      css: 'linear-gradient(to right, #9333EA, #DB2777)',
      usage: 'Primary CTAs, premium features'
    },
    {
      name: 'Premium Blue',
      class: 'bg-gradient-to-r from-blue-600 to-cyan-600',
      css: 'linear-gradient(to right, #2563EB, #0891B2)',
      usage: 'Information, secondary CTAs'
    },
    {
      name: 'Success Gradient',
      class: 'bg-gradient-to-r from-green-600 to-teal-600',
      css: 'linear-gradient(to right, #16A34A, #0D9488)',
      usage: 'Success states, confirmations'
    },
    {
      name: 'Sunset Gradient',
      class: 'bg-gradient-to-r from-orange-500 to-pink-500',
      css: 'linear-gradient(to right, #F97316, #EC4899)',
      usage: 'Attention, highlights'
    },
    {
      name: 'Mesh Gradient',
      class: 'gradient-mesh',
      css: 'radial-gradient mesh (see CSS)',
      usage: 'Hero sections, backgrounds'
    },
    {
      name: 'Dark Purple',
      class: 'bg-gradient-to-br from-purple-900 via-purple-800 to-purple-900',
      css: 'linear-gradient(to bottom right, #581C87, #6B21A8, #581C87)',
      usage: 'Dark mode backgrounds'
    },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Gradients
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Gradient combinations for premium feel and visual interest
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {gradients.map((gradient) => (
          <div
            key={gradient.name}
            className={cn(
              "rounded-lg overflow-hidden border",
              darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
            )}
          >
            <div className={cn(
              "w-full h-48 flex items-center justify-center",
              gradient.class
            )}>
              <span className="font-bold text-white text-lg shadow-lg">
                {gradient.name}
              </span>
            </div>
            <div className={cn(
              "p-4",
              darkMode ? "bg-gray-800/50" : "bg-white"
            )}>
              <div className={cn(
                "text-xs font-mono mb-2 p-2 rounded",
                darkMode ? "bg-gray-900 text-gray-700 dark:text-gray-300" : "bg-gray-50 text-gray-700"
              )}>
                {gradient.css}
              </div>
              <div className={cn(
                "text-xs",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                {gradient.usage}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Text Colors
function TextColorsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Text Colors
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Semantic text color classes for consistent typography
        </p>
      </div>

      <div className={cn(
        "p-8 rounded-lg border space-y-6",
        darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
      )}>
        <div>
          <div className={cn(
            "text-lg font-medium mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <code className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
              .text-primary
            </code>
          </div>
          <p className="text-primary text-lg">
            This is primary text used for main headings and important content.
            {darkMode ? ' (gray-100 in dark mode)' : ' (gray-900 in light mode)'}
          </p>
        </div>

        <div>
          <div className={cn(
            "text-lg font-medium mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <code className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
              .text-secondary
            </code>
          </div>
          <p className="text-secondary text-lg">
            This is secondary text used for subheadings and regular content.
            {darkMode ? ' (gray-300 in dark mode)' : ' (gray-700 in light mode)'}
          </p>
        </div>

        <div>
          <div className={cn(
            "text-lg font-medium mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <code className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
              .text-muted
            </code>
          </div>
          <p className="text-muted text-lg">
            This is muted text used for hints, captions, and less important information.
            {darkMode ? ' (gray-400 in dark mode)' : ' (gray-600 in light mode)'}
          </p>
        </div>

        <div>
          <div className={cn(
            "text-lg font-medium mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <code className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
              .text-disabled
            </code>
          </div>
          <p className="text-disabled text-lg">
            This is disabled text used for inactive or unavailable content.
            (gray-500 in both modes)
          </p>
        </div>

        <div>
          <div className={cn(
            "text-lg font-medium mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <code className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
              .text-gradient
            </code>
          </div>
          <p className="text-gradient text-2xl font-bold">
            This is gradient text for premium features and emphasis!
          </p>
        </div>

        <div>
          <div className={cn(
            "text-lg font-medium mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <code className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
              .text-gradient-blue
            </code>
          </div>
          <p className="text-gradient-blue text-2xl font-bold">
            This is blue gradient text for information and links!
          </p>
        </div>
      </div>
    </section>
  )
}

// Background Effects
function BackgroundEffectsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Background Effects
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Glass morphism and special background effects
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Glass Effect */}
        <div className="relative h-64 rounded-lg overflow-hidden bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500">
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="glass p-8 rounded-2xl">
              <h4 className="text-xl font-bold text-gray-900 mb-2">.glass</h4>
              <p className="text-gray-700">
                Light glass morphism effect with backdrop blur
              </p>
              <code className="text-xs bg-black/10 px-2 py-1 rounded mt-2 inline-block">
                bg-white/80 backdrop-blur-xl
              </code>
            </div>
          </div>
        </div>

        {/* Glass Dark Effect */}
        <div className="relative h-64 rounded-lg overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="glass-dark p-8 rounded-2xl">
              <h4 className="text-xl font-bold text-white mb-2">.glass-dark</h4>
              <p className="text-gray-700 dark:text-gray-300">
                Dark glass morphism effect with backdrop blur
              </p>
              <code className="text-xs bg-white/10 px-2 py-1 rounded mt-2 inline-block text-gray-700 dark:text-gray-300">
                bg-gray-900/80 backdrop-blur-xl
              </code>
            </div>
          </div>
        </div>

        {/* Gradient Mesh */}
        <div className="relative h-64 rounded-lg overflow-hidden">
          <div className="gradient-mesh absolute inset-0" />
          <div className="relative h-full flex items-center justify-center p-8">
            <div className={cn(
              "p-8 rounded-2xl backdrop-blur-sm border",
              darkMode ? "bg-gray-900/50 border-gray-200 dark:border-gray-700" : "bg-white/50 border-gray-200"
            )}>
              <h4 className={cn(
                "text-xl font-bold mb-2",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                .gradient-mesh
              </h4>
              <p className={cn(
                darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
              )}>
                Radial gradient mesh for backgrounds
              </p>
            </div>
          </div>
        </div>

        {/* Glow Effect */}
        <div className={cn(
          "h-64 rounded-lg flex items-center justify-center p-8",
          darkMode ? "bg-gray-900" : "bg-gray-100"
        )}>
          <div className="glow bg-purple-600 p-8 rounded-2xl">
            <h4 className="text-xl font-bold text-white mb-2">.glow</h4>
            <p className="text-white/90">
              Permanent glow effect
            </p>
            <code className="text-xs bg-white/10 px-2 py-1 rounded mt-2 inline-block text-white/80">
              box-shadow glow
            </code>
          </div>
        </div>
      </div>
    </section>
  )
}

// Color Card Component
function ColorCard({ color, darkMode }: { color: any; darkMode: boolean }) {
  const [copied, setCopied] = React.useState(false)

  const copyToClipboard = () => {
    navigator.clipboard.writeText(color.hex)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className={cn(
        "rounded-lg overflow-hidden border",
        darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
      )}
    >
      <div className={cn("w-full h-32", color.class)} />
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className={cn(
            "font-semibold",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            {color.name}
          </div>
          <button
            onClick={copyToClipboard}
            className={cn(
              "p-1.5 rounded hover:bg-gray-700/50 transition-colors",
              darkMode ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"
            )}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        <div className={cn(
          "text-sm font-mono",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          {color.hex}
        </div>
        {color.usage && (
          <div className={cn(
            "text-xs",
            darkMode ? "text-gray-500" : "text-gray-500"
          )}>
            {color.usage}
          </div>
        )}
      </div>
    </div>
  )
}
