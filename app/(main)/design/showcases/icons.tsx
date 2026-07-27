'use client'

import React, { useState } from 'react'
import {
  // Actions
  Plus, Minus, X, Check, Edit, Trash, Save, Copy, Download, Upload, Share, Send,
  // Navigation
  ChevronLeft, ChevronRight, ChevronDown, ChevronUp, ArrowLeft, ArrowRight, Home, Menu, MoreVertical, MoreHorizontal,
  // UI
  Search, Settings, User, Bell, Heart, Star, Filter, Grid, List, Eye, EyeOff,
  // Status
  AlertCircle, CheckCircle, XCircle, Info, HelpCircle, Loader2, Clock, Calendar,
  // Communication
  Mail, MessageSquare, Phone, Globe, Linkedin, Twitter, Github,
  // Files
  File, FileText, Folder, Image, Video, Music, Paperclip,
  // Data
  TrendingUp, TrendingDown, BarChart, PieChart, Activity, Database,
  // Misc
  Zap, Sparkles, Lock, Unlock, Sun, Moon, Palette, Code
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ShowcaseProps {
  darkMode: boolean
}

// Main Icons Showcase
export function IconsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-16">
      <IconLibraryShowcase darkMode={darkMode} />
      <IconSizesShowcase darkMode={darkMode} />
      <IconColorsShowcase darkMode={darkMode} />
      <IconButtonsShowcase darkMode={darkMode} />
      <AnimatedIconsShowcase darkMode={darkMode} />
    </div>
  )
}

// Icon Library
function IconLibraryShowcase({ darkMode }: ShowcaseProps) {
  const iconCategories = [
    {
      name: 'Actions',
      icons: [
        { name: 'Plus', Icon: Plus },
        { name: 'Minus', Icon: Minus },
        { name: 'X', Icon: X },
        { name: 'Check', Icon: Check },
        { name: 'Edit', Icon: Edit },
        { name: 'Trash', Icon: Trash },
        { name: 'Save', Icon: Save },
        { name: 'Copy', Icon: Copy },
        { name: 'Download', Icon: Download },
        { name: 'Upload', Icon: Upload },
        { name: 'Share', Icon: Share },
        { name: 'Send', Icon: Send },
      ]
    },
    {
      name: 'Navigation',
      icons: [
        { name: 'ChevronLeft', Icon: ChevronLeft },
        { name: 'ChevronRight', Icon: ChevronRight },
        { name: 'ChevronDown', Icon: ChevronDown },
        { name: 'ChevronUp', Icon: ChevronUp },
        { name: 'ArrowLeft', Icon: ArrowLeft },
        { name: 'ArrowRight', Icon: ArrowRight },
        { name: 'Home', Icon: Home },
        { name: 'Menu', Icon: Menu },
        { name: 'MoreVertical', Icon: MoreVertical },
        { name: 'MoreHorizontal', Icon: MoreHorizontal },
      ]
    },
    {
      name: 'UI Elements',
      icons: [
        { name: 'Search', Icon: Search },
        { name: 'Settings', Icon: Settings },
        { name: 'User', Icon: User },
        { name: 'Bell', Icon: Bell },
        { name: 'Heart', Icon: Heart },
        { name: 'Star', Icon: Star },
        { name: 'Filter', Icon: Filter },
        { name: 'Grid', Icon: Grid },
        { name: 'List', Icon: List },
        { name: 'Eye', Icon: Eye },
        { name: 'EyeOff', Icon: EyeOff },
      ]
    },
    {
      name: 'Status & Alerts',
      icons: [
        { name: 'AlertCircle', Icon: AlertCircle },
        { name: 'CheckCircle', Icon: CheckCircle },
        { name: 'XCircle', Icon: XCircle },
        { name: 'Info', Icon: Info },
        { name: 'HelpCircle', Icon: HelpCircle },
        { name: 'Loader2', Icon: Loader2 },
        { name: 'Clock', Icon: Clock },
        { name: 'Calendar', Icon: Calendar },
      ]
    },
    {
      name: 'Communication',
      icons: [
        { name: 'Mail', Icon: Mail },
        { name: 'MessageSquare', Icon: MessageSquare },
        { name: 'Phone', Icon: Phone },
        { name: 'Globe', Icon: Globe },
        { name: 'Linkedin', Icon: Linkedin },
        { name: 'Twitter', Icon: Twitter },
        { name: 'Github', Icon: Github },
      ]
    },
    {
      name: 'Files & Media',
      icons: [
        { name: 'File', Icon: File },
        { name: 'FileText', Icon: FileText },
        { name: 'Folder', Icon: Folder },
        { name: 'Image', Icon: Image },
        { name: 'Video', Icon: Video },
        { name: 'Music', Icon: Music },
        { name: 'Paperclip', Icon: Paperclip },
      ]
    },
    {
      name: 'Data & Charts',
      icons: [
        { name: 'TrendingUp', Icon: TrendingUp },
        { name: 'TrendingDown', Icon: TrendingDown },
        { name: 'BarChart', Icon: BarChart },
        { name: 'PieChart', Icon: PieChart },
        { name: 'Activity', Icon: Activity },
        { name: 'Database', Icon: Database },
      ]
    },
    {
      name: 'Miscellaneous',
      icons: [
        { name: 'Zap', Icon: Zap },
        { name: 'Sparkles', Icon: Sparkles },
        { name: 'Lock', Icon: Lock },
        { name: 'Unlock', Icon: Unlock },
        { name: 'Sun', Icon: Sun },
        { name: 'Moon', Icon: Moon },
        { name: 'Palette', Icon: Palette },
        { name: 'Code', Icon: Code },
      ]
    },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Icon Library
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Lucide React icon library - 80+ commonly used icons organized by category
        </p>
      </div>

      <div className="space-y-8">
        {iconCategories.map((category) => (
          <div key={category.name}>
            <h4 className={cn(
              "text-lg font-medium mb-4",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {category.name}
            </h4>
            <div className={cn(
              "grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-4 p-6 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
            )}>
              {category.icons.map(({ name, Icon }) => (
                <div
                  key={name}
                  className={cn(
                    "flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-700/50 transition-colors cursor-pointer group",
                    darkMode ? "hover:bg-gray-700/50" : "hover:bg-gray-100"
                  )}
                  title={name}
                >
                  <Icon className={cn(
                    "w-6 h-6",
                    darkMode ? "text-gray-400 group-hover:text-white" : "text-gray-600 group-hover:text-gray-900"
                  )} />
                  <span className={cn(
                    "text-xs text-center",
                    darkMode ? "text-gray-500 group-hover:text-gray-700 dark:text-gray-300" : "text-gray-500 group-hover:text-gray-700"
                  )}>
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Icon Sizes
function IconSizesShowcase({ darkMode }: ShowcaseProps) {
  const sizes = [
    { name: 'Extra Small', class: 'w-3 h-3', size: '12px' },
    { name: 'Small', class: 'w-4 h-4', size: '16px' },
    { name: 'Medium', class: 'w-5 h-5', size: '20px' },
    { name: 'Large', class: 'w-6 h-6', size: '24px' },
    { name: 'Extra Large', class: 'w-8 h-8', size: '32px' },
    { name: '2XL', class: 'w-10 h-10', size: '40px' },
    { name: '3XL', class: 'w-12 h-12', size: '48px' },
    { name: '4XL', class: 'w-16 h-16', size: '64px' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Icon Sizes
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Standard icon sizes from 12px to 64px
        </p>
      </div>

      <div className={cn(
        "p-8 rounded-lg border",
        darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
      )}>
        <div className="flex items-end justify-around flex-wrap gap-8">
          {sizes.map((size) => (
            <div key={size.name} className="flex flex-col items-center gap-3">
              <Sparkles className={cn(
                size.class,
                darkMode ? "text-purple-400" : "text-purple-600"
              )} />
              <div className="text-center">
                <div className={cn(
                  "text-sm font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  {size.name}
                </div>
                <div className={cn(
                  "text-xs",
                  darkMode ? "text-gray-500" : "text-gray-500"
                )}>
                  {size.size}
                </div>
                <code className={cn(
                  "text-xs px-2 py-0.5 rounded mt-1 inline-block",
                  darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
                )}>
                  {size.class}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Icon Colors
function IconColorsShowcase({ darkMode }: ShowcaseProps) {
  const colorVariants = [
    { name: 'Primary', class: 'text-purple-600' },
    { name: 'Success', class: 'text-green-600' },
    { name: 'Warning', class: 'text-yellow-600' },
    { name: 'Danger', class: 'text-red-600' },
    { name: 'Info', class: 'text-blue-600' },
    { name: 'Gray', class: darkMode ? 'text-gray-400' : 'text-gray-600' },
    { name: 'White', class: 'text-white', bg: 'bg-gray-900' },
    { name: 'Gradient', class: 'text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Icon Colors
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Semantic color variants for icons
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-6">
        {colorVariants.map((variant) => (
          <div
            key={variant.name}
            className={cn(
              "flex flex-col items-center gap-3 p-6 rounded-lg border",
              variant.bg,
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
            )}
          >
            <CheckCircle className={cn("w-10 h-10", variant.class)} />
            <div className="text-center">
              <div className={cn(
                "text-sm font-medium",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {variant.name}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// Icon Buttons
function IconButtonsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Icon Buttons
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Common icon button patterns and usage
        </p>
      </div>

      <div className="space-y-6">
        {/* Solid Icon Buttons */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Solid Icon Buttons
          </h4>
          <div className="flex items-center gap-3 flex-wrap">
            <button className="p-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors">
              <Plus className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors">
              <Check className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors">
              <Trash className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ghost Icon Buttons */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Ghost Icon Buttons
          </h4>
          <div className="flex items-center gap-3 flex-wrap">
            <button className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
            )}>
              <Settings className="w-5 h-5" />
            </button>
            <button className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
            )}>
              <User className="w-5 h-5" />
            </button>
            <button className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
            )}>
              <Bell className="w-5 h-5" />
            </button>
            <button className={cn(
              "p-2 rounded-lg transition-colors",
              darkMode ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
            )}>
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Outlined Icon Buttons */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Outlined Icon Buttons
          </h4>
          <div className="flex items-center gap-3 flex-wrap">
            <button className={cn(
              "p-2 rounded-lg border-2 transition-colors",
              darkMode
                ? "border-purple-600 text-purple-400 hover:bg-purple-600 hover:text-white"
                : "border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white"
            )}>
              <Edit className="w-5 h-5" />
            </button>
            <button className={cn(
              "p-2 rounded-lg border-2 transition-colors",
              darkMode
                ? "border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
                : "border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
            )}>
              <Save className="w-5 h-5" />
            </button>
            <button className={cn(
              "p-2 rounded-lg border-2 transition-colors",
              darkMode
                ? "border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                : "border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
            )}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Icon with Text */}
        <div className={cn(
          "p-6 rounded-lg border",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <h4 className={cn(
            "text-sm font-medium mb-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Icons with Text
          </h4>
          <div className="flex items-center gap-3 flex-wrap">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors">
              <Plus className="w-5 h-5" />
              <span>New Item</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors">
              <Download className="w-5 h-5" />
              <span>Download</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors">
              <Share className="w-5 h-5" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

// Animated Icons
function AnimatedIconsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <section>
      <div className="mb-6">
        <h3 className={cn(
          "text-2xl font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Animated Icons
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
        )}>
          Icons with animation effects for loading and interaction states
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Spinning */}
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
              "text-sm font-medium",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Spinning
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded mt-1 inline-block",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-spin
            </code>
          </div>
        </div>

        {/* Pulse */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <Heart className={cn(
            "w-12 h-12 animate-pulse",
            darkMode ? "text-red-400" : "text-red-600"
          )} />
          <div className="text-center">
            <div className={cn(
              "text-sm font-medium",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Pulse
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded mt-1 inline-block",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-pulse
            </code>
          </div>
        </div>

        {/* Bounce */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <ChevronDown className={cn(
            "w-12 h-12 animate-bounce",
            darkMode ? "text-green-400" : "text-green-600"
          )} />
          <div className="text-center">
            <div className={cn(
              "text-sm font-medium",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Bounce
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded mt-1 inline-block",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-bounce
            </code>
          </div>
        </div>

        {/* Ping */}
        <div className={cn(
          "p-8 rounded-lg border flex flex-col items-center justify-center gap-4",
          darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200 shadow-sm"
        )}>
          <div className="relative">
            <Bell className={cn(
              "w-12 h-12",
              darkMode ? "text-blue-400" : "text-blue-600"
            )} />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></span>
            </span>
          </div>
          <div className="text-center">
            <div className={cn(
              "text-sm font-medium",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Ping
            </div>
            <code className={cn(
              "text-xs px-2 py-0.5 rounded mt-1 inline-block",
              darkMode ? "bg-gray-900 text-gray-400" : "bg-gray-100 text-gray-600"
            )}>
              animate-ping
            </code>
          </div>
        </div>
      </div>
    </section>
  )
}
