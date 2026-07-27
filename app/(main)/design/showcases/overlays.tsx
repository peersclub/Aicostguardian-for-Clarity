'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Info, Settings, Trash, Calendar, HelpCircle, User, Bell, CreditCard
} from 'lucide-react'

interface ShowcaseProps {
  darkMode: boolean
}

export function OverlaysShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-12">
      <DialogShowcase darkMode={darkMode} />
      <SheetShowcase darkMode={darkMode} />
      <PopoverShowcase darkMode={darkMode} />
      <TooltipShowcase darkMode={darkMode} />
    </div>
  )
}

// Dialog Showcase
function DialogShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Dialogs & Modals
        </h3>
        <div className="space-y-4">
          {/* Basic Dialog */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Basic Dialog
            </h4>
            <Dialog>
              <DialogTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                    : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
                )}>
                  Open Dialog
                </button>
              </DialogTrigger>
              <DialogContent className={cn(
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white" : "bg-white border-gray-200 text-gray-900"
              )}>
                <DialogHeader>
                  <DialogTitle>Dialog Title</DialogTitle>
                  <DialogDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This is a description of what this dialog does. It provides context to the user.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                  )}>
                    Dialog content goes here. You can add any React components or HTML elements.
                  </p>
                </div>
                <DialogFooter>
                  <button className={cn(
                    "px-4 py-2 rounded-lg transition-colors",
                    darkMode
                      ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                  )}>
                    Cancel
                  </button>
                  <button className={cn(
                    "px-4 py-2 rounded-lg transition-colors",
                    darkMode
                      ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                      : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
                  )}>
                    Continue
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Form Dialog */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Form Dialog
            </h4>
            <Dialog>
              <DialogTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                )}>
                  Edit Profile
                </button>
              </DialogTrigger>
              <DialogContent className={cn(
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <DialogHeader>
                  <DialogTitle className={cn(
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Edit Profile
                  </DialogTitle>
                  <DialogDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    Make changes to your profile here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label className={cn(
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}>
                      Name
                    </Label>
                    <Input
                      defaultValue="John Doe"
                      className={cn(
                        darkMode
                          ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                          : "bg-white border-gray-300 text-gray-900"
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className={cn(
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}>
                      Email
                    </Label>
                    <Input
                      type="email"
                      defaultValue="john@example.com"
                      className={cn(
                        darkMode
                          ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                          : "bg-white border-gray-300 text-gray-900"
                      )}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <button className={cn(
                    "px-4 py-2 rounded-lg transition-colors",
                    darkMode
                      ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                      : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
                  )}>
                    Save Changes
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Destructive Dialog */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Destructive Action
            </h4>
            <Dialog>
              <DialogTrigger asChild>
                <button className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors">
                  Delete Account
                </button>
              </DialogTrigger>
              <DialogContent className={cn(
                darkMode ? "bg-gray-900 border-red-700" : "bg-white border-red-200"
              )}>
                <DialogHeader>
                  <DialogTitle className={cn(
                    "flex items-center gap-2",
                    darkMode ? "text-red-400" : "text-red-600"
                  )}>
                    <Trash className="w-5 h-5" />
                    Delete Account
                  </DialogTitle>
                  <DialogDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <button className={cn(
                    "px-4 py-2 rounded-lg transition-colors",
                    darkMode
                      ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                  )}>
                    Cancel
                  </button>
                  <button className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors">
                    Delete Account
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  )
}

// Sheet Showcase
function SheetShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Sheets & Side Panels
        </h3>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {/* Right Sheet */}
            <Sheet>
              <SheetTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                    : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
                )}>
                  Open Right
                </button>
              </SheetTrigger>
              <SheetContent side="right" className={cn(
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <SheetHeader>
                  <SheetTitle className={cn(
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Right Side Panel
                  </SheetTitle>
                  <SheetDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This panel slides in from the right side of the screen.
                  </SheetDescription>
                </SheetHeader>
                <div className="py-6">
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                  )}>
                    Sheet content goes here. Perfect for filters, settings, or detailed information.
                  </p>
                </div>
              </SheetContent>
            </Sheet>

            {/* Left Sheet */}
            <Sheet>
              <SheetTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                )}>
                  Open Left
                </button>
              </SheetTrigger>
              <SheetContent side="left" className={cn(
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <SheetHeader>
                  <SheetTitle className={cn(
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Left Side Panel
                  </SheetTitle>
                  <SheetDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This panel slides in from the left side.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>

            {/* Top Sheet */}
            <Sheet>
              <SheetTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                )}>
                  Open Top
                </button>
              </SheetTrigger>
              <SheetContent side="top" className={cn(
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <SheetHeader>
                  <SheetTitle className={cn(
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Top Panel
                  </SheetTitle>
                  <SheetDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This panel slides down from the top.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>

            {/* Bottom Sheet */}
            <Sheet>
              <SheetTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                )}>
                  Open Bottom
                </button>
              </SheetTrigger>
              <SheetContent side="bottom" className={cn(
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <SheetHeader>
                  <SheetTitle className={cn(
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Bottom Panel
                  </SheetTitle>
                  <SheetDescription className={cn(
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This panel slides up from the bottom.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  )
}

// Popover Showcase
function PopoverShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Popovers
        </h3>
        <div className="space-y-6">
          {/* Basic Popover */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Basic Popover
            </h4>
            <Popover>
              <PopoverTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors",
                  darkMode
                    ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                    : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
                )}>
                  Open Popover
                </button>
              </PopoverTrigger>
              <PopoverContent className={cn(
                "w-80",
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className="space-y-2">
                  <h4 className={cn(
                    "font-medium",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Popover Title
                  </h4>
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    This is a popover with some content. It's perfect for displaying additional information or actions.
                  </p>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Date Picker Popover */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              With Form Controls
            </h4>
            <Popover>
              <PopoverTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors flex items-center gap-2",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-white border border-gray-200 dark:border-gray-700"
                    : "bg-white hover:bg-gray-50 text-gray-900 border border-gray-300"
                )}>
                  <Calendar className="w-4 h-4" />
                  Pick a date
                </button>
              </PopoverTrigger>
              <PopoverContent className={cn(
                "w-80",
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className="space-y-4">
                  <h4 className={cn(
                    "font-medium",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Select Date Range
                  </h4>
                  <div className="space-y-2">
                    <Label className={cn(
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}>
                      From
                    </Label>
                    <Input
                      type="date"
                      className={cn(
                        darkMode
                          ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                          : "bg-white border-gray-300 text-gray-900"
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className={cn(
                      darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                    )}>
                      To
                    </Label>
                    <Input
                      type="date"
                      className={cn(
                        darkMode
                          ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                          : "bg-white border-gray-300 text-gray-900"
                      )}
                    />
                  </div>
                  <button className={cn(
                    "w-full px-4 py-2 rounded-lg transition-colors",
                    darkMode
                      ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                      : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
                  )}>
                    Apply
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Menu Popover */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Menu Style
            </h4>
            <Popover>
              <PopoverTrigger asChild>
                <button className={cn(
                  "px-4 py-2 rounded-lg transition-colors flex items-center gap-2",
                  darkMode
                    ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                )}>
                  <Settings className="w-4 h-4" />
                  Options
                </button>
              </PopoverTrigger>
              <PopoverContent className={cn(
                "w-56 p-0",
                darkMode ? "bg-gray-900 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div>
                  {[
                    { icon: User, label: 'Profile' },
                    { icon: Bell, label: 'Notifications' },
                    { icon: CreditCard, label: 'Billing' },
                    { icon: Settings, label: 'Settings' },
                  ].map((item, index) => (
                    <button
                      key={index}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                        darkMode
                          ? "hover:bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                          : "hover:bg-gray-50 text-gray-700"
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>
    </div>
  )
}

// Tooltip Showcase
function TooltipShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Tooltips
        </h3>
        <TooltipProvider>
          <div className="space-y-6">
            {/* Basic Tooltips */}
            <div>
              <h4 className={cn(
                "text-xs font-medium mb-3",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Basic Tooltips
              </h4>
              <div className="flex gap-4">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className={cn(
                      "px-4 py-2 rounded-lg transition-colors",
                      darkMode
                        ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                        : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                    )}>
                      Hover me
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className={cn(
                    darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-gray-900 border-gray-800"
                  )}>
                    <p className="text-white">This is a tooltip</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className={cn(
                      "p-2 rounded-lg transition-colors",
                      darkMode
                        ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                        : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                    )}>
                      <Info className="w-5 h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className={cn(
                    darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-gray-900 border-gray-800"
                  )}>
                    <p className="text-white">Additional information</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className={cn(
                      "p-2 rounded-lg transition-colors",
                      darkMode
                        ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                        : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                    )}>
                      <HelpCircle className="w-5 h-5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className={cn(
                    "max-w-xs",
                    darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-gray-900 border-gray-800"
                  )}>
                    <p className="text-white">This is a longer tooltip with more information that wraps to multiple lines.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Icon Tooltips */}
            <div>
              <h4 className={cn(
                "text-xs font-medium mb-3",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Icon Tooltips
              </h4>
              <div className="flex gap-2">
                {[
                  { icon: User, label: 'User profile' },
                  { icon: Bell, label: 'Notifications' },
                  { icon: Settings, label: 'Settings' },
                  { icon: HelpCircle, label: 'Help center' },
                ].map((item, index) => (
                  <Tooltip key={index}>
                    <TooltipTrigger asChild>
                      <button className={cn(
                        "p-2 rounded-lg transition-colors",
                        darkMode
                          ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      )}>
                        <item.icon className="w-4 h-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className={cn(
                      darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-gray-900 border-gray-800"
                    )}>
                      <p className="text-white text-sm">{item.label}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>
        </TooltipProvider>
      </div>
    </div>
  )
}
