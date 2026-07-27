'use client'

import React from 'react'
import { Zap, Key } from 'lucide-react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { MODELS } from '../../constants'
import type { ModelOption } from '../../types'
import type { Provider } from '@/lib/core/api-key.service'

interface ModelSelectorProps {
    autoOptimize: boolean
    selectedModel: ModelOption
    projectContext: any
    isProjectSettingsActive: boolean
    onAutoOptimizeChange: (enabled: boolean) => void
    onModelChange: (model: ModelOption) => void
    isModelAvailable: (model: ModelOption) => boolean
    getProviderIcon: (provider: string, className?: string) => React.ReactNode
}

export function ModelSelector({
    autoOptimize,
    selectedModel,
    projectContext,
    isProjectSettingsActive,
    onAutoOptimizeChange,
    onModelChange,
    isModelAvailable,
    getProviderIcon,
}: ModelSelectorProps) {
    if (isProjectSettingsActive) {
        // Show project settings model (disabled state)
        return (
            <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Model:</span>
                <div className="flex items-center gap-2 px-3 py-1 bg-gray-800/50 border border-gray-700 rounded-md opacity-75">
                    {getProviderIcon(projectContext.defaultProvider, "w-4 h-4")}
                    <span className="text-xs text-gray-300">
                        {MODELS.find(m => m.id === projectContext.defaultModel)?.name || projectContext.defaultModel}
                    </span>
                    <span className="text-xs text-indigo-400">(Project Setting)</span>
                </div>
            </div>
        )
    }

    // Show normal dropdown when no project settings
    return (
        <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Model:</span>
            <div className="relative">
                <Select
                    value={autoOptimize ? "auto" : selectedModel.id}
                    onValueChange={(value) => {
                        if (value === "auto") {
                            onAutoOptimizeChange(true)
                        } else {
                            onAutoOptimizeChange(false)
                            const model = MODELS.find(m => m.id === value)
                            if (model && isModelAvailable(model)) {
                                onModelChange(model)
                            }
                        }
                    }}
                >
                    <SelectTrigger className="w-44 bg-gray-800/50 border-gray-700 text-white h-7">
                        <div className="flex items-center gap-2">
                            {autoOptimize ? (
                                <>
                                    <Zap className="w-4 h-4 text-indigo-400" />
                                    <span className="truncate text-xs text-indigo-400 font-medium">Auto</span>
                                </>
                            ) : (
                                <>
                                    {getProviderIcon(selectedModel.provider, "w-4 h-4")}
                                    <span className="truncate text-xs">{selectedModel.name}</span>
                                </>
                            )}
                        </div>
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900/95 backdrop-blur-xl border-gray-700">
                        {/* Auto-Optimize Option */}
                        <SelectItem value="auto" className="hover:bg-gray-800/50 py-3 pl-2">
                            <div className="flex items-center gap-3 w-full">
                                <Zap className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                <div className="flex flex-col min-w-0 flex-1">
                                    <span className="text-indigo-400 font-medium text-sm">Auto</span>
                                    <span className="text-xs text-gray-500 leading-tight">
                                        Balanced quality and speed,<br />
                                        recommended for most tasks
                                    </span>
                                </div>
                            </div>
                        </SelectItem>

                        {/* Separator */}
                        <div className="h-px bg-gray-700 my-1" />

                        {/* Manual Model Selection */}
                        {MODELS.map(model => (
                            <SelectItem
                                key={model.id}
                                value={model.id}
                                disabled={!isModelAvailable(model)}
                                className="hover:bg-gray-800/50 pl-2"
                            >
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        {getProviderIcon(model.provider, "w-4 h-4")}
                                        <span>{model.name}</span>
                                    </div>
                                    {!isModelAvailable(model) && (
                                        <Key className="w-3 h-3 text-red-400 ml-2" />
                                    )}
                                </div>
                            </SelectItem>
                        ))}

                        {/* Manage Keys Link */}
                        <div className="p-2 border-t border-gray-700 mt-1">
                            <a
                                href="/settings/api-keys"
                                className="flex items-center justify-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 w-full hover:bg-gray-800/50 py-1.5 rounded transition-colors"
                            >
                                <Key className="w-3 h-3" />
                                Manage API Keys
                            </a>
                        </div>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}
