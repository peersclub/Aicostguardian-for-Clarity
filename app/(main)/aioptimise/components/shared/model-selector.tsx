'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, Zap, Brain, Code, Sparkles, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MODELS } from '../../constants'

interface ModelSelectorProps {
    open: boolean
    onSelect: (provider: string, model: string) => void
    onClose: () => void
    selectedModel?: { provider: string; model: string }
}

const providerColors: Record<string, string> = {
    openai: 'from-green-500 to-emerald-600',
    claude: 'from-orange-500 to-amber-600',
    anthropic: 'from-orange-500 to-amber-600',
    gemini: 'from-blue-500 to-cyan-600',
    google: 'from-blue-500 to-cyan-600',
    mistral: 'from-purple-500 to-violet-600',
    perplexity: 'from-teal-500 to-cyan-600',
    grok: 'from-red-500 to-rose-600',
}

const speedIcons: Record<string, typeof Zap> = {
    fast: Zap,
    medium: Brain,
    slow: Code,
}

export function ModelSelector({ open, onSelect, onClose, selectedModel }: ModelSelectorProps) {
    const [search, setSearch] = useState('')
    const [hoveredModel, setHoveredModel] = useState<string | null>(null)

    const filteredModels = MODELS.filter(model =>
        model.name.toLowerCase().includes(search.toLowerCase()) ||
        model.provider.toLowerCase().includes(search.toLowerCase())
    )

    // Group models by provider
    const groupedModels = filteredModels.reduce((acc, model) => {
        const provider = model.provider
        if (!acc[provider]) acc[provider] = []
        acc[provider].push(model)
        return acc
    }, {} as Record<string, typeof MODELS>)

    if (!open) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="bg-white dark:bg-gray-900 border border-violet-500/30 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-violet-500/20">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
                                <Sparkles className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-white">Select Model</h2>
                                <p className="text-sm text-gray-400">Choose the best model for your task</p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="text-gray-400 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    </div>

                    {/* Search */}
                    <div className="p-4 border-b border-violet-500/20">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search models..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-10 bg-gray-800/50 border-violet-500/30 text-white placeholder:text-gray-500"
                            />
                        </div>
                    </div>

                    {/* Model List */}
                    <div className="p-4 overflow-y-auto max-h-[50vh] space-y-6">
                        {Object.entries(groupedModels).map(([provider, models]) => (
                            <div key={provider}>
                                <h3 className="text-sm font-medium text-gray-400 mb-3 capitalize flex items-center gap-2">
                                    <div className={cn('w-2 h-2 rounded-full bg-gradient-to-r', providerColors[provider] || 'from-gray-500 to-gray-600')} />
                                    {provider}
                                </h3>
                                <div className="grid gap-2">
                                    {models.map(model => {
                                        const SpeedIcon = speedIcons[model.speed] || Zap
                                        const isSelected = selectedModel?.provider === model.provider && selectedModel?.model === model.id
                                        const isHovered = hoveredModel === model.id

                                        return (
                                            <motion.button
                                                key={model.id}
                                                onClick={() => onSelect(model.provider, model.id)}
                                                onMouseEnter={() => setHoveredModel(model.id)}
                                                onMouseLeave={() => setHoveredModel(null)}
                                                className={cn(
                                                    'w-full p-3 rounded-xl text-left transition-all duration-200',
                                                    'border border-transparent',
                                                    isSelected
                                                        ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 border-violet-500/50'
                                                        : 'bg-gray-800/50 hover:bg-gray-800 hover:border-violet-500/30'
                                                )}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.99 }}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={cn(
                                                            'p-2 rounded-lg bg-gradient-to-br',
                                                            providerColors[model.provider] || 'from-gray-500 to-gray-600'
                                                        )}>
                                                            <SpeedIcon className="h-4 w-4 text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-white flex items-center gap-2">
                                                                {model.name}
                                                                {isSelected && <Check className="h-4 w-4 text-green-400" />}
                                                            </div>
                                                            <div className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                                                                <span>{model.contextLength.toLocaleString()} tokens</span>
                                                                <span className="text-gray-600">•</span>
                                                                <span className="capitalize">{model.speed}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-xs text-gray-500">
                                                            ${model.inputCost.toFixed(4)}/1K in
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            ${model.outputCost.toFixed(4)}/1K out
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Capabilities */}
                                                <AnimatePresence>
                                                    {(isHovered || isSelected) && model.capabilities && (
                                                        <motion.div
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            className="mt-2 flex flex-wrap gap-1"
                                                        >
                                                            {model.capabilities.map(cap => (
                                                                <span
                                                                    key={cap}
                                                                    className="px-2 py-0.5 text-xs rounded-full bg-violet-500/20 text-violet-300"
                                                                >
                                                                    {cap}
                                                                </span>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </motion.button>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}
