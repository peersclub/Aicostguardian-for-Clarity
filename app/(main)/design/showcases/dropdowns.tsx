import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  ChevronDown,
  Check,
  Settings,
  User,
  LogOut,
  Mail,
  Bell,
  Search,
  Plus,
  Edit,
  Trash,
  Download,
  Share,
  Copy,
  Star,
  Heart,
  Filter
} from 'lucide-react'

interface ShowcaseProps {
  darkMode: boolean
}

export function DropdownsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-16">
      <BasicDropdownShowcase darkMode={darkMode} />
      <DropdownWithIconsShowcase darkMode={darkMode} />
      <DropdownWithDividersShowcase darkMode={darkMode} />
      <DropdownPositionsShowcase darkMode={darkMode} />
      <SelectDropdownShowcase darkMode={darkMode} />
      <MultiSelectDropdownShowcase darkMode={darkMode} />
    </div>
  )
}

// Basic Dropdown Showcase
function BasicDropdownShowcase({ darkMode }: ShowcaseProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <h3 className={cn(
        "text-xl font-semibold mb-4",
        darkMode ? "text-gray-100" : "text-gray-900"
      )}>
        Basic Dropdown
      </h3>
      <p className={cn(
        "text-sm mb-6",
        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
      )}>
        Simple dropdown menu
      </p>

      <div className="relative inline-block">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all",
            darkMode
              ? "bg-gray-100 dark:bg-gray-800 text-gray-300 hover:bg-gray-700"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          )}
        >
          Menu
          <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className={cn(
              "absolute left-0 top-full mt-2 w-48 rounded-lg border shadow-lg z-20",
              darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="py-1">
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  Menu Item 1
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  Menu Item 2
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  Menu Item 3
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// Dropdown with Icons Showcase
function DropdownWithIconsShowcase({ darkMode }: ShowcaseProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <h3 className={cn(
        "text-xl font-semibold mb-4",
        darkMode ? "text-gray-100" : "text-gray-900"
      )}>
        Dropdown with Icons
      </h3>
      <p className={cn(
        "text-sm mb-6",
        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
      )}>
        Menu items with icon elements
      </p>

      <div className="relative inline-block">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="px-4 py-2 rounded-lg font-medium text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all flex items-center gap-2"
        >
          Actions
          <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className={cn(
              "absolute left-0 top-full mt-2 w-56 rounded-lg border shadow-lg z-20",
              darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="py-1">
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <Copy className="w-4 h-4" />
                  Duplicate
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <Share className="w-4 h-4" />
                  Share
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3 text-red-500 hover:bg-red-500/10"
                )}>
                  <Trash className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// Dropdown with Dividers Showcase
function DropdownWithDividersShowcase({ darkMode }: ShowcaseProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <h3 className={cn(
        "text-xl font-semibold mb-4",
        darkMode ? "text-gray-100" : "text-gray-900"
      )}>
        Dropdown with Dividers
      </h3>
      <p className={cn(
        "text-sm mb-6",
        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
      )}>
        Sectioned menu with separators
      </p>

      <div className="relative inline-block">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "px-4 py-2 rounded-lg font-medium border flex items-center gap-2 transition-all",
            darkMode
              ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-300 hover:bg-gray-700"
              : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
          )}
        >
          <User className="w-4 h-4" />
          Account
          <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className={cn(
              "absolute left-0 top-full mt-2 w-56 rounded-lg border shadow-lg z-20",
              darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="py-1">
                <div className="px-4 py-2">
                  <div className={cn("text-sm font-medium", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-900")}>
                    John Doe
                  </div>
                  <div className={cn("text-xs", darkMode ? "text-gray-500" : "text-gray-500")}>
                    john@example.com
                  </div>
                </div>

                <div className={cn("h-px my-1", darkMode ? "bg-gray-700" : "bg-gray-200")} />

                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <User className="w-4 h-4" />
                  Profile
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                  darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                )}>
                  <Bell className="w-4 h-4" />
                  Notifications
                </button>

                <div className={cn("h-px my-1", darkMode ? "bg-gray-700" : "bg-gray-200")} />

                <button className={cn(
                  "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3 text-red-500 hover:bg-red-500/10"
                )}>
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// Dropdown Positions Showcase
function DropdownPositionsShowcase({ darkMode }: ShowcaseProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  return (
    <div>
      <h3 className={cn(
        "text-xl font-semibold mb-4",
        darkMode ? "text-gray-100" : "text-gray-900"
      )}>
        Dropdown Positions
      </h3>
      <p className={cn(
        "text-sm mb-6",
        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
      )}>
        Different placement options
      </p>

      <div className="flex flex-wrap gap-4">
        {/* Bottom Left */}
        <div className="relative inline-block">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'bl' ? null : 'bl')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm",
              darkMode ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300" : "bg-gray-200 text-gray-700"
            )}
          >
            Bottom Left
          </button>
          {openDropdown === 'bl' && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
              <div className={cn(
                "absolute left-0 top-full mt-2 w-40 rounded-lg border shadow-lg z-20 py-1",
                darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className={cn("px-4 py-2 text-sm", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                  Bottom Left
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Right */}
        <div className="relative inline-block">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'br' ? null : 'br')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm",
              darkMode ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300" : "bg-gray-200 text-gray-700"
            )}
          >
            Bottom Right
          </button>
          {openDropdown === 'br' && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
              <div className={cn(
                "absolute right-0 top-full mt-2 w-40 rounded-lg border shadow-lg z-20 py-1",
                darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className={cn("px-4 py-2 text-sm", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                  Bottom Right
                </div>
              </div>
            </>
          )}
        </div>

        {/* Top Left */}
        <div className="relative inline-block">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'tl' ? null : 'tl')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm",
              darkMode ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300" : "bg-gray-200 text-gray-700"
            )}
          >
            Top Left
          </button>
          {openDropdown === 'tl' && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
              <div className={cn(
                "absolute left-0 bottom-full mb-2 w-40 rounded-lg border shadow-lg z-20 py-1",
                darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className={cn("px-4 py-2 text-sm", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                  Top Left
                </div>
              </div>
            </>
          )}
        </div>

        {/* Top Right */}
        <div className="relative inline-block">
          <button
            onClick={() => setOpenDropdown(openDropdown === 'tr' ? null : 'tr')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm",
              darkMode ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300" : "bg-gray-200 text-gray-700"
            )}
          >
            Top Right
          </button>
          {openDropdown === 'tr' && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
              <div className={cn(
                "absolute right-0 bottom-full mb-2 w-40 rounded-lg border shadow-lg z-20 py-1",
                darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className={cn("px-4 py-2 text-sm", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                  Top Right
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Select Dropdown Showcase
function SelectDropdownShowcase({ darkMode }: ShowcaseProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState('Option 1')

  const options = ['Option 1', 'Option 2', 'Option 3', 'Option 4']

  return (
    <div>
      <h3 className={cn(
        "text-xl font-semibold mb-4",
        darkMode ? "text-gray-100" : "text-gray-900"
      )}>
        Select Dropdown
      </h3>
      <p className={cn(
        "text-sm mb-6",
        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
      )}>
        Single selection dropdown
      </p>

      <div className="max-w-xs">
        <label className={cn("block text-sm font-medium mb-2", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
          Select an option
        </label>

        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "w-full px-4 py-2 rounded-lg border text-left flex items-center justify-between transition-all",
              darkMode
                ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-300 focus:border-purple-500"
                : "bg-white border-gray-300 text-gray-900 focus:border-purple-500"
            )}
          >
            {selected}
            <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
          </button>

          {isOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
              <div className={cn(
                "absolute left-0 right-0 top-full mt-2 rounded-lg border shadow-lg z-20 max-h-60 overflow-auto",
                darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className="py-1">
                  {options.map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        setSelected(option)
                        setIsOpen(false)
                      }}
                      className={cn(
                        "w-full px-4 py-2 text-left text-sm transition-colors flex items-center justify-between",
                        selected === option
                          ? darkMode
                            ? "bg-purple-500/20 text-purple-400"
                            : "bg-purple-100 text-purple-700"
                          : darkMode
                            ? "text-gray-300 hover:bg-gray-700"
                            : "text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      {option}
                      {selected === option && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Multi-Select Dropdown Showcase
function MultiSelectDropdownShowcase({ darkMode }: ShowcaseProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>(['React', 'TypeScript'])

  const options = ['React', 'Vue', 'Angular', 'Svelte', 'TypeScript', 'JavaScript']

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      setSelected(selected.filter(item => item !== option))
    } else {
      setSelected([...selected, option])
    }
  }

  return (
    <div>
      <h3 className={cn(
        "text-xl font-semibold mb-4",
        darkMode ? "text-gray-100" : "text-gray-900"
      )}>
        Multi-Select Dropdown
      </h3>
      <p className={cn(
        "text-sm mb-6",
        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
      )}>
        Multiple selection dropdown
      </p>

      <div className="max-w-xs">
        <label className={cn("block text-sm font-medium mb-2", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
          Select technologies
        </label>

        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn(
              "w-full px-4 py-2 rounded-lg border text-left flex items-center justify-between transition-all",
              darkMode
                ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-300 focus:border-purple-500"
                : "bg-white border-gray-300 text-gray-900 focus:border-purple-500"
            )}
          >
            <span className="flex-1 truncate">
              {selected.length > 0 ? `${selected.length} selected` : 'Select options'}
            </span>
            <ChevronDown className={cn("w-4 h-4 transition-transform flex-shrink-0", isOpen && "rotate-180")} />
          </button>

          {selected.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {selected.map((item) => (
                <span
                  key={item}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md flex items-center gap-2",
                    darkMode ? "bg-purple-500/20 text-purple-400" : "bg-purple-100 text-purple-700"
                  )}
                >
                  {item}
                  <button
                    onClick={() => toggleOption(item)}
                    className="hover:bg-purple-500/30 rounded-full"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {isOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
              <div className={cn(
                "absolute left-0 right-0 top-full mt-2 rounded-lg border shadow-lg z-20 max-h-60 overflow-auto",
                darkMode ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
              )}>
                <div className="py-1">
                  {options.map((option) => (
                    <button
                      key={option}
                      onClick={() => toggleOption(option)}
                      className={cn(
                        "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                        darkMode ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded border flex items-center justify-center",
                        selected.includes(option)
                          ? "bg-purple-600 border-purple-600"
                          : darkMode
                            ? "border-gray-600"
                            : "border-gray-300"
                      )}>
                        {selected.includes(option) && <Check className="w-3 h-3 text-gray-900 dark:text-white" />}
                      </div>
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
