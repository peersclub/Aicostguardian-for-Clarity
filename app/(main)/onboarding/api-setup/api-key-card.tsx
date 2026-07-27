import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    XCircle,
    Loader2,
    TestTube,
    AlertCircle,
    Eye,
    EyeOff,
    Edit2,
    Save,
    Trash2,
    ExternalLink
} from 'lucide-react'
import { apiKeyManager, ValidationResult } from '@/lib/api-key-manager'
import { ApiKeyStatus } from '@/hooks/use-api-keys'
import { toast } from 'sonner'

interface ProviderConfig {
    id: string
    name: string
    logo: React.ReactNode
    placeholder: string
    docsUrl: string
    models: string[]
}

interface ApiKeyCardProps {
    provider: ProviderConfig
    existingKey?: ApiKeyStatus
    onSave: (key: string) => Promise<boolean>
    onTest: () => Promise<boolean>
    onDelete: () => Promise<boolean>
}

export function ApiKeyCard({
    provider,
    existingKey,
    onSave,
    onTest,
    onDelete
}: ApiKeyCardProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [keyValue, setKeyValue] = useState('')
    const [showKey, setShowKey] = useState(false)
    const [isValidating, setIsValidating] = useState(false)
    const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
    const [isSaving, setIsSaving] = useState(false)

    // Reset state when existing key changes
    useEffect(() => {
        if (existingKey?.isValid) {
            setIsEditing(false)
            setValidationResult(null)
            setKeyValue('')
        }
    }, [existingKey?.isValid])

    const handleValidate = async () => {
        if (!keyValue || keyValue.length < 5) return

        setIsValidating(true)
        try {
            const result = await apiKeyManager.validateKey(provider.id, keyValue)
            setValidationResult(result)
            if (result.valid) {
                toast.success(`Valid ${provider.name} key detected`)
            } else {
                toast.error(result.error || 'Invalid API key')
            }
        } catch (error) {
            toast.error('Validation failed')
        } finally {
            setIsValidating(false)
        }
    }

    const handleSave = async () => {
        if (!validationResult?.valid) return

        setIsSaving(true)
        try {
            const success = await onSave(keyValue)
            if (success) {
                setIsEditing(false)
                setValidationResult(null)
                setKeyValue('')
            }
        } finally {
            setIsSaving(false)
        }
    }

    const handleTest = async () => {
        setIsValidating(true)
        try {
            const success = await onTest()
            if (success) toast.success('Connection test successful')
            else toast.error('Connection test failed')
        } finally {
            setIsValidating(false)
        }
    }

    const isConnected = !!existingKey?.isValid

    return (
        <div className="group flex flex-col md:grid md:grid-cols-[250px_1fr_130px] gap-4 p-4 items-center hover:bg-gray-900/50 transition-colors">
            {/* COLUMN 1: PROVIDER IDENTITY */}
            <div className="flex items-center gap-3 w-full">
                <div className="w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center p-1.5 shrink-0">
                    {provider.logo}
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-200">{provider.name}</span>
                    <a
                        href={provider.docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-gray-500 hover:text-purple-400 flex items-center gap-0.5 transition-colors"
                    >
                        Get Key <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                </div>
            </div>

            {/* COLUMN 2: KEY INPUT / VALUE */}
            <div className="w-full relative">
                {!isConnected || isEditing ? (
                    // EDIT MODE
                    <div className="relative group/input">
                        <Input
                            type={showKey ? 'text' : 'password'}
                            placeholder={provider.placeholder || `Enter ${provider.name} API Key...`}
                            value={keyValue}
                            onChange={(e) => {
                                setKeyValue(e.target.value)
                                setValidationResult(null)
                            }}
                            disabled={isValidating || isSaving}
                            className="w-full h-9 font-mono text-xs bg-gray-950 border-gray-800 focus:border-gray-700 focus:ring-1 focus:ring-gray-700 pr-20 transition-all placeholder:text-gray-700 text-gray-300"
                        />
                        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setShowKey(!showKey)}
                                className="p-1 hover:bg-gray-800 rounded text-gray-500 hover:text-gray-300 transition-colors"
                            >
                                {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                        </div>

                        {/* Validation Error Popover */}
                        {validationResult && !validationResult.valid && (
                            <div className="absolute top-10 left-0 z-10 bg-red-950 border border-red-900 text-red-400 text-xs px-2 py-1 rounded shadow-xl flex items-center gap-2">
                                <AlertCircle className="w-3 h-3" />
                                {validationResult.error}
                            </div>
                        )}
                    </div>
                ) : (
                    // VIEW MODE (Masked)
                    <div className="flex items-center gap-2 h-9 px-3 rounded border border-transparent group-hover:border-gray-800 transition-colors">
                        <div className="font-mono text-xs text-gray-500 flex items-center gap-1 select-none">
                            <span className="text-gray-600">•••••••••••••••••••••</span>
                            <span className="text-gray-600 hidden group-hover:inline opacity-50">Encrypted</span>
                        </div>
                    </div>
                )}
            </div>

            {/* COLUMN 3: STATUS / ACTIONS */}
            <div className="flex items-center justify-end gap-2 w-full">
                {!isConnected || isEditing ? (
                    // SAVE ACTIONS
                    <>
                        {validationResult?.valid ? (
                            <Button
                                size="sm"
                                onClick={handleSave}
                                disabled={isSaving}
                                className="h-8 bg-gray-100 hover:bg-white text-black font-medium px-4"
                            >
                                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save'}
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={handleValidate}
                                disabled={!keyValue.trim() || isValidating}
                                className="h-8 bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700"
                            >
                                {isValidating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Validate'}
                            </Button>
                        )}
                        {isEditing && isConnected && (
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setIsEditing(false)}
                                className="h-8 w-8 p-0 text-gray-500 hover:text-gray-300"
                            >
                                <XCircle className="w-4 h-4" />
                            </Button>
                        )}
                    </>
                ) : (
                    // MANAGE ACTIONS - Show status + action buttons
                    <div className="flex items-center gap-3">
                        {/* Status Badge */}
                        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]"></div>
                            <span className="text-xs font-medium text-green-400">Active</span>
                        </div>

                        {/* Action Buttons - Always visible */}
                        <div className="flex items-center gap-1">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={handleTest}
                                disabled={isValidating}
                                title="Test Connection"
                                className="h-9 w-9 p-0 text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                            >
                                {isValidating ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube className="w-5 h-5" />}
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                    setKeyValue('')
                                    setIsEditing(true)
                                }}
                                title="Edit Key"
                                className="h-9 w-9 p-0 text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                            >
                                <Edit2 className="w-5 h-5" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={onDelete}
                                title="Remove Key"
                                className="h-9 w-9 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                            >
                                <Trash2 className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
