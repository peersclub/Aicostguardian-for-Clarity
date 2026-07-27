'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Home, Settings, User, Bell, CreditCard, Shield,
  ChevronDown, ChevronRight
} from 'lucide-react'

interface ShowcaseProps {
  darkMode: boolean
}

export function NavigationShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-12">
      <TabsShowcase darkMode={darkMode} />
      <SeparatorShowcase darkMode={darkMode} />
      <CollapsibleShowcase darkMode={darkMode} />
    </div>
  )
}

// Tabs Showcase
function TabsShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Tabs
        </h3>
        <div className="space-y-8">
          {/* Default Tabs */}
          <Tabs defaultValue="account" className="w-full">
            <TabsList className={cn(
              darkMode
                ? "bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                : "bg-gray-100 border border-gray-200"
            )}>
              <TabsTrigger
                value="account"
                className={cn(
                  darkMode
                    ? "data-[state=active]:bg-gray-900 data-[state=active]:text-white"
                    : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                )}
              >
                Account
              </TabsTrigger>
              <TabsTrigger
                value="password"
                className={cn(
                  darkMode
                    ? "data-[state=active]:bg-gray-900 data-[state=active]:text-white"
                    : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                )}
              >
                Password
              </TabsTrigger>
              <TabsTrigger
                value="team"
                className={cn(
                  darkMode
                    ? "data-[state=active]:bg-gray-900 data-[state=active]:text-white"
                    : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                )}
              >
                Team
              </TabsTrigger>
            </TabsList>
            <TabsContent value="account" className={cn(
              "mt-4 p-4 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <h4 className={cn(
                "font-medium mb-2",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Account Settings
              </h4>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Manage your account settings and preferences.
              </p>
            </TabsContent>
            <TabsContent value="password" className={cn(
              "mt-4 p-4 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <h4 className={cn(
                "font-medium mb-2",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Password Settings
              </h4>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Update your password and security preferences.
              </p>
            </TabsContent>
            <TabsContent value="team" className={cn(
              "mt-4 p-4 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <h4 className={cn(
                "font-medium mb-2",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Team Settings
              </h4>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Manage your team members and permissions.
              </p>
            </TabsContent>
          </Tabs>

          {/* Icon Tabs */}
          <Tabs defaultValue="home" className="w-full">
            <TabsList className={cn(
              darkMode
                ? "bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                : "bg-gray-100 border border-gray-200"
            )}>
              <TabsTrigger
                value="home"
                className={cn(
                  "gap-2",
                  darkMode
                    ? "data-[state=active]:bg-gray-900 data-[state=active]:text-white"
                    : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                )}
              >
                <Home className="w-4 h-4" />
                Home
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className={cn(
                  "gap-2",
                  darkMode
                    ? "data-[state=active]:bg-gray-900 data-[state=active]:text-white"
                    : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                )}
              >
                <Settings className="w-4 h-4" />
                Settings
              </TabsTrigger>
              <TabsTrigger
                value="profile"
                className={cn(
                  "gap-2",
                  darkMode
                    ? "data-[state=active]:bg-gray-900 data-[state=active]:text-white"
                    : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                )}
              >
                <User className="w-4 h-4" />
                Profile
              </TabsTrigger>
            </TabsList>
            <TabsContent value="home" className={cn(
              "mt-4 p-6 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="flex items-center gap-3 mb-3">
                <Home className="w-5 h-5 text-purple-600" />
                <h4 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Home Dashboard
                </h4>
              </div>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Welcome to your home dashboard. View your recent activity and metrics.
              </p>
            </TabsContent>
            <TabsContent value="settings" className={cn(
              "mt-4 p-6 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="flex items-center gap-3 mb-3">
                <Settings className="w-5 h-5 text-purple-600" />
                <h4 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Settings Panel
                </h4>
              </div>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Configure your application settings and preferences here.
              </p>
            </TabsContent>
            <TabsContent value="profile" className={cn(
              "mt-4 p-6 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="flex items-center gap-3 mb-3">
                <User className="w-5 h-5 text-purple-600" />
                <h4 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  User Profile
                </h4>
              </div>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                Manage your personal information and profile details.
              </p>
            </TabsContent>
          </Tabs>

          {/* Vertical Tabs */}
          <div className={cn(
            "p-4 rounded-lg border",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <h4 className={cn(
              "text-sm font-medium mb-4",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Vertical Tabs Example
            </h4>
            <Tabs defaultValue="notifications" className="flex gap-4">
              <TabsList className={cn(
                "flex-col h-auto",
                darkMode
                  ? "bg-gray-900 border border-gray-200 dark:border-gray-700"
                  : "bg-gray-50 border border-gray-200"
              )}>
                <TabsTrigger
                  value="notifications"
                  className={cn(
                    "w-full justify-start gap-2",
                    darkMode
                      ? "data-[state=active]:bg-gray-100 dark:bg-gray-800 data-[state=active]:text-white"
                      : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                  )}
                >
                  <Bell className="w-4 h-4" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger
                  value="billing"
                  className={cn(
                    "w-full justify-start gap-2",
                    darkMode
                      ? "data-[state=active]:bg-gray-100 dark:bg-gray-800 data-[state=active]:text-white"
                      : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                  )}
                >
                  <CreditCard className="w-4 h-4" />
                  Billing
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className={cn(
                    "w-full justify-start gap-2",
                    darkMode
                      ? "data-[state=active]:bg-gray-100 dark:bg-gray-800 data-[state=active]:text-white"
                      : "data-[state=active]:bg-white data-[state=active]:text-gray-900"
                  )}
                >
                  <Shield className="w-4 h-4" />
                  Security
                </TabsTrigger>
              </TabsList>
              <div className="flex-1">
                <TabsContent value="notifications" className="mt-0">
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    Configure your notification preferences.
                  </p>
                </TabsContent>
                <TabsContent value="billing" className="mt-0">
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    Manage your billing and subscription.
                  </p>
                </TabsContent>
                <TabsContent value="security" className="mt-0">
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    Update your security settings.
                  </p>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}

// Separator Showcase
function SeparatorShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Separators
        </h3>
        <div className="space-y-8">
          {/* Horizontal Separator */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Horizontal
            </h4>
            <div className={cn(
              "p-4 rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div>
                <h5 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Section 1
                </h5>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  Content for the first section
                </p>
              </div>
              <Separator className={cn(
                "my-4",
                darkMode ? "bg-gray-700" : "bg-gray-200"
              )} />
              <div>
                <h5 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Section 2
                </h5>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  Content for the second section
                </p>
              </div>
              <Separator className={cn(
                "my-4",
                darkMode ? "bg-gray-700" : "bg-gray-200"
              )} />
              <div>
                <h5 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Section 3
                </h5>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  Content for the third section
                </p>
              </div>
            </div>
          </div>

          {/* Vertical Separator */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Vertical
            </h4>
            <div className={cn(
              "p-4 rounded-lg border flex items-center gap-4",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="flex-1">
                <p className={cn(
                  "text-sm font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Item 1
                </p>
              </div>
              <Separator
                orientation="vertical"
                className={cn(
                  "h-12",
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                )}
              />
              <div className="flex-1">
                <p className={cn(
                  "text-sm font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Item 2
                </p>
              </div>
              <Separator
                orientation="vertical"
                className={cn(
                  "h-12",
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                )}
              />
              <div className="flex-1">
                <p className={cn(
                  "text-sm font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Item 3
                </p>
              </div>
            </div>
          </div>

          {/* With Content */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              With Labels
            </h4>
            <div className={cn(
              "p-4 rounded-lg border space-y-4",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <div className="flex items-center gap-3">
                <Separator className={cn(
                  "flex-1",
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                )} />
                <span className={cn(
                  "text-xs font-medium",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
                )}>
                  OR
                </span>
                <Separator className={cn(
                  "flex-1",
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                )} />
              </div>
              <div className="flex items-center gap-3">
                <Separator className={cn(
                  "flex-1",
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                )} />
                <span className={cn(
                  "text-xs font-medium",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-500"
                )}>
                  CONTINUE WITH
                </span>
                <Separator className={cn(
                  "flex-1",
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                )} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Collapsible Showcase
function CollapsibleShowcase({ darkMode }: ShowcaseProps) {
  const [isOpen1, setIsOpen1] = useState(false)
  const [isOpen2, setIsOpen2] = useState(true)
  const [openItems, setOpenItems] = useState<string[]>(['item1'])

  const toggleItem = (item: string) => {
    setOpenItems(prev =>
      prev.includes(item)
        ? prev.filter(i => i !== item)
        : [...prev, item]
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Collapsible
        </h3>
        <div className="space-y-6">
          {/* Basic Collapsible */}
          <Collapsible open={isOpen1} onOpenChange={setIsOpen1}>
            <div className={cn(
              "rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-opacity-50 transition-colors">
                <h4 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Click to expand
                </h4>
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform",
                  isOpen1 && "rotate-180",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )} />
              </CollapsibleTrigger>
              <CollapsibleContent className={cn(
                "px-4 pb-4",
                darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
              )}>
                <p className="text-sm">
                  This is the collapsible content. It can contain any React components or HTML elements.
                </p>
              </CollapsibleContent>
            </div>
          </Collapsible>

          {/* Pre-opened Collapsible */}
          <Collapsible open={isOpen2} onOpenChange={setIsOpen2}>
            <div className={cn(
              "rounded-lg border",
              darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
            )}>
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-opacity-50 transition-colors">
                <h4 className={cn(
                  "font-medium",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Initially open
                </h4>
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform",
                  isOpen2 && "rotate-180",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )} />
              </CollapsibleTrigger>
              <CollapsibleContent className="px-4 pb-4">
                <p className={cn(
                  "text-sm mb-3",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  This collapsible section starts in an open state.
                </p>
                <div className={cn(
                  "p-3 rounded border",
                  darkMode ? "bg-gray-900/50 border-gray-200 dark:border-gray-700" : "bg-gray-50 border-gray-200"
                )}>
                  <p className={cn(
                    "text-xs",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    Nested content works great too!
                  </p>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>

          {/* Accordion-style Collapsibles */}
          <div className="space-y-2">
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Accordion Style
            </h4>
            {['item1', 'item2', 'item3'].map((item, index) => (
              <Collapsible
                key={item}
                open={openItems.includes(item)}
                onOpenChange={() => toggleItem(item)}
              >
                <div className={cn(
                  "rounded-lg border",
                  darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
                )}>
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-opacity-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <ChevronRight className={cn(
                        "w-4 h-4 transition-transform",
                        openItems.includes(item) && "rotate-90",
                        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                      )} />
                      <h5 className={cn(
                        "font-medium",
                        darkMode ? "text-white" : "text-gray-900"
                      )}>
                        Section {index + 1}
                      </h5>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className={cn(
                    "px-4 pb-4 pl-11",
                    darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                  )}>
                    <p className="text-sm">
                      Content for section {index + 1}. Click another section to collapse this one.
                    </p>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
