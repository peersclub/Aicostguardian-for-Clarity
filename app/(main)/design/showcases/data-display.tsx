'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  FileText, Database, Inbox, Search, TrendingUp, ArrowDown, ArrowUp,
  MoreVertical, Check, X
} from 'lucide-react'

interface ShowcaseProps {
  darkMode: boolean
}

export function DataDisplayShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-12">
      <TableShowcase darkMode={darkMode} />
      <AvatarShowcase darkMode={darkMode} />
      <EmptyStatesShowcase darkMode={darkMode} />
    </div>
  )
}

// Table Showcase
function TableShowcase({ darkMode }: ShowcaseProps) {
  const [sortBy, setSortBy] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const data = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Editor', status: 'Active' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Viewer', status: 'Inactive' },
    { id: 4, name: 'Alice Williams', email: 'alice@example.com', role: 'Editor', status: 'Active' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Tables
        </h3>
        <div className="space-y-6">
          {/* Basic Table */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Basic Table
            </h4>
            <div className={cn(
              "rounded-lg border overflow-hidden",
              darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
            )}>
              <Table>
                <TableHeader className={cn(
                  darkMode ? "bg-gray-800/50" : "bg-gray-50"
                )}>
                  <TableRow className={cn(
                    darkMode ? "border-gray-200 dark:border-gray-700 hover:bg-gray-800/50" : "border-gray-200 hover:bg-gray-50"
                  )}>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Name</TableHead>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Email</TableHead>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Role</TableHead>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((row) => (
                    <TableRow
                      key={row.id}
                      className={cn(
                        darkMode
                          ? "border-gray-200 dark:border-gray-700 hover:bg-gray-800/50"
                          : "border-gray-200 hover:bg-gray-50"
                      )}
                    >
                      <TableCell className={cn(
                        "font-medium",
                        darkMode ? "text-white" : "text-gray-900"
                      )}>
                        {row.name}
                      </TableCell>
                      <TableCell className={cn(
                        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                      )}>
                        {row.email}
                      </TableCell>
                      <TableCell className={cn(
                        darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                      )}>
                        {row.role}
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-1 text-xs rounded-full",
                          row.status === 'Active'
                            ? darkMode
                              ? "bg-green-900/20 text-green-400"
                              : "bg-green-100 text-green-700"
                            : darkMode
                              ? "bg-gray-100 dark:bg-gray-800 text-gray-400"
                              : "bg-gray-100 text-gray-600"
                        )}>
                          {row.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Table with Actions */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              With Actions
            </h4>
            <div className={cn(
              "rounded-lg border overflow-hidden",
              darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
            )}>
              <Table>
                <TableHeader className={cn(
                  darkMode ? "bg-gray-800/50" : "bg-gray-50"
                )}>
                  <TableRow className={cn(
                    darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
                  )}>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>User</TableHead>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Usage</TableHead>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Cost</TableHead>
                    <TableHead className={cn(darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { user: 'Engineering', usage: '45K tokens', cost: '$12.50', trend: 'up' },
                    { user: 'Marketing', usage: '23K tokens', cost: '$6.25', trend: 'down' },
                    { user: 'Sales', usage: '31K tokens', cost: '$8.75', trend: 'up' },
                  ].map((row, index) => (
                    <TableRow
                      key={index}
                      className={cn(
                        darkMode
                          ? "border-gray-200 dark:border-gray-700 hover:bg-gray-800/50"
                          : "border-gray-200 hover:bg-gray-50"
                      )}
                    >
                      <TableCell className={cn(
                        "font-medium",
                        darkMode ? "text-white" : "text-gray-900"
                      )}>
                        {row.user}
                      </TableCell>
                      <TableCell className={cn(
                        "flex items-center gap-2",
                        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                      )}>
                        {row.usage}
                        {row.trend === 'up' ? (
                          <TrendingUp className="w-4 h-4 text-green-500" />
                        ) : (
                          <ArrowDown className="w-4 h-4 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell className={cn(
                        darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                      )}>
                        {row.cost}
                      </TableCell>
                      <TableCell>
                        <button className={cn(
                          "p-1 rounded hover:bg-gray-700 transition-colors",
                          darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                        )}>
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Compact Table */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Compact Style
            </h4>
            <div className={cn(
              "rounded-lg border overflow-hidden",
              darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
            )}>
              <Table>
                <TableHeader className={cn(
                  darkMode ? "bg-gray-800/50" : "bg-gray-50"
                )}>
                  <TableRow className={cn(
                    darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
                  )}>
                    <TableHead className={cn("py-2 text-xs", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                      Model
                    </TableHead>
                    <TableHead className={cn("py-2 text-xs", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                      Calls
                    </TableHead>
                    <TableHead className={cn("py-2 text-xs", darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700")}>
                      Cost
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { model: 'GPT-4', calls: '1,234', cost: '$45.67' },
                    { model: 'Claude 3', calls: '856', cost: '$32.10' },
                    { model: 'Gemini Pro', calls: '422', cost: '$15.80' },
                  ].map((row, index) => (
                    <TableRow
                      key={index}
                      className={cn(
                        darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-200"
                      )}
                    >
                      <TableCell className={cn(
                        "py-2 text-sm font-medium",
                        darkMode ? "text-white" : "text-gray-900"
                      )}>
                        {row.model}
                      </TableCell>
                      <TableCell className={cn(
                        "py-2 text-sm",
                        darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                      )}>
                        {row.calls}
                      </TableCell>
                      <TableCell className={cn(
                        "py-2 text-sm",
                        darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
                      )}>
                        {row.cost}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Avatar Showcase
function AvatarShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Avatars
        </h3>
        <div className="space-y-6">
          {/* Avatar Sizes */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Sizes
            </h4>
            <div className="flex items-end gap-4">
              <div className="text-center">
                <Avatar className="w-8 h-8 mb-2">
                  <AvatarFallback className={cn(
                    darkMode ? "bg-purple-900/20 text-purple-400" : "bg-purple-100 text-purple-700"
                  )}>
                    SM
                  </AvatarFallback>
                </Avatar>
                <p className={cn(
                  "text-xs",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  Small
                </p>
              </div>

              <div className="text-center">
                <Avatar className="w-10 h-10 mb-2">
                  <AvatarFallback className={cn(
                    darkMode ? "bg-purple-900/20 text-purple-400" : "bg-purple-100 text-purple-700"
                  )}>
                    MD
                  </AvatarFallback>
                </Avatar>
                <p className={cn(
                  "text-xs",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  Medium
                </p>
              </div>

              <div className="text-center">
                <Avatar className="w-12 h-12 mb-2">
                  <AvatarFallback className={cn(
                    darkMode ? "bg-purple-900/20 text-purple-400" : "bg-purple-100 text-purple-700"
                  )}>
                    LG
                  </AvatarFallback>
                </Avatar>
                <p className={cn(
                  "text-xs",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  Large
                </p>
              </div>

              <div className="text-center">
                <Avatar className="w-16 h-16 mb-2">
                  <AvatarFallback className={cn(
                    darkMode ? "bg-purple-900/20 text-purple-400" : "bg-purple-100 text-purple-700"
                  )}>
                    XL
                  </AvatarFallback>
                </Avatar>
                <p className={cn(
                  "text-xs",
                  darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
                )}>
                  X-Large
                </p>
              </div>
            </div>
          </div>

          {/* Avatar Variants */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Variants
            </h4>
            <div className="flex gap-4">
              <Avatar className="w-12 h-12">
                <AvatarFallback className={cn(
                  darkMode ? "bg-blue-900/20 text-blue-400" : "bg-blue-100 text-blue-700"
                )}>
                  JD
                </AvatarFallback>
              </Avatar>

              <Avatar className="w-12 h-12">
                <AvatarFallback className={cn(
                  darkMode ? "bg-green-900/20 text-green-400" : "bg-green-100 text-green-700"
                )}>
                  AS
                </AvatarFallback>
              </Avatar>

              <Avatar className="w-12 h-12">
                <AvatarFallback className={cn(
                  darkMode ? "bg-orange-900/20 text-orange-400" : "bg-orange-100 text-orange-700"
                )}>
                  BJ
                </AvatarFallback>
              </Avatar>

              <Avatar className="w-12 h-12">
                <AvatarFallback className={cn(
                  darkMode ? "bg-pink-900/20 text-pink-400" : "bg-pink-100 text-pink-700"
                )}>
                  MW
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          {/* Avatar Group */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Avatar Group
            </h4>
            <div className="flex -space-x-2">
              {['JD', 'AS', 'BJ', 'MW', '+3'].map((initial, index) => (
                <Avatar key={index} className={cn(
                  "w-10 h-10 border-2",
                  darkMode ? "border-gray-900" : "border-white"
                )}>
                  <AvatarFallback className={cn(
                    index === 4 && (darkMode ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300" : "bg-gray-200 text-gray-700"),
                    index !== 4 && (darkMode ? "bg-purple-900/20 text-purple-400" : "bg-purple-100 text-purple-700")
                  )}>
                    {initial}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
          </div>

          {/* Avatar with Status */}
          <div>
            <h4 className={cn(
              "text-xs font-medium mb-3",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              With Status Indicator
            </h4>
            <div className="flex gap-4">
              {[
                { initials: 'JD', status: 'online' },
                { initials: 'AS', status: 'away' },
                { initials: 'BJ', status: 'offline' },
              ].map((user, index) => (
                <div key={index} className="relative">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className={cn(
                      darkMode ? "bg-purple-900/20 text-purple-400" : "bg-purple-100 text-purple-700"
                    )}>
                      {user.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className={cn(
                    "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2",
                    darkMode ? "border-gray-900" : "border-white",
                    user.status === 'online' && "bg-green-500",
                    user.status === 'away' && "bg-yellow-500",
                    user.status === 'offline' && "bg-gray-400"
                  )} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Empty States Showcase
function EmptyStatesShowcase({ darkMode }: ShowcaseProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className={cn(
          "text-sm font-semibold mb-3",
          darkMode ? "text-gray-700 dark:text-gray-300" : "text-gray-700"
        )}>
          Empty States
        </h3>
        <div className="space-y-6">
          {/* No Data */}
          <div className={cn(
            "p-12 rounded-lg border text-center",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <Database className={cn(
              "w-12 h-12 mx-auto mb-4",
              darkMode ? "text-gray-600" : "text-gray-600 dark:text-gray-400"
            )} />
            <h4 className={cn(
              "text-lg font-semibold mb-2",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              No data available
            </h4>
            <p className={cn(
              "text-sm mb-4",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Get started by adding your first item.
            </p>
            <button className={cn(
              "px-4 py-2 rounded-lg transition-colors",
              darkMode
                ? "bg-purple-600 hover:bg-purple-700 text-gray-900 dark:text-white"
                : "bg-purple-500 hover:bg-purple-600 text-gray-900 dark:text-white"
            )}>
              Add Item
            </button>
          </div>

          {/* No Search Results */}
          <div className={cn(
            "p-12 rounded-lg border text-center",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <Search className={cn(
              "w-12 h-12 mx-auto mb-4",
              darkMode ? "text-gray-600" : "text-gray-600 dark:text-gray-400"
            )} />
            <h4 className={cn(
              "text-lg font-semibold mb-2",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              No results found
            </h4>
            <p className={cn(
              "text-sm mb-4",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Try adjusting your search or filter to find what you're looking for.
            </p>
            <button className={cn(
              "px-4 py-2 rounded-lg transition-colors",
              darkMode
                ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                : "bg-gray-200 hover:bg-gray-300 text-gray-900"
            )}>
              Clear Filters
            </button>
          </div>

          {/* Empty Inbox */}
          <div className={cn(
            "p-12 rounded-lg border text-center",
            darkMode ? "bg-gray-800/50 border-gray-200 dark:border-gray-700" : "bg-white border-gray-200"
          )}>
            <Inbox className={cn(
              "w-12 h-12 mx-auto mb-4",
              darkMode ? "text-gray-600" : "text-gray-600 dark:text-gray-400"
            )} />
            <h4 className={cn(
              "text-lg font-semibold mb-2",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Inbox zero!
            </h4>
            <p className={cn(
              "text-sm",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              You're all caught up. New messages will appear here.
            </p>
          </div>

          {/* No Files */}
          <div className={cn(
            "p-12 rounded-lg border-2 border-dashed text-center",
            darkMode ? "border-gray-200 dark:border-gray-700" : "border-gray-300"
          )}>
            <FileText className={cn(
              "w-12 h-12 mx-auto mb-4",
              darkMode ? "text-gray-600" : "text-gray-600 dark:text-gray-400"
            )} />
            <h4 className={cn(
              "text-lg font-semibold mb-2",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              No files uploaded
            </h4>
            <p className={cn(
              "text-sm mb-4",
              darkMode ? "text-gray-600 dark:text-gray-400" : "text-gray-600"
            )}>
              Drag and drop files here or click to browse
            </p>
            <button className={cn(
              "px-4 py-2 rounded-lg transition-colors",
              darkMode
                ? "bg-gray-100 dark:bg-gray-800 hover:bg-gray-700 text-gray-900 dark:text-white"
                : "bg-gray-200 hover:bg-gray-300 text-gray-900"
            )}>
              Browse Files
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
