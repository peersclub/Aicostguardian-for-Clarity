'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Upload, ArrowRight, SaveAll } from 'lucide-react'
import { toast } from 'sonner'
import { useApiKeysContext } from '@/components/providers/ApiKeysProvider'
import { Provider } from '@/lib/core/api-key.service'
import { ApiKeyCard } from './api-key-card'
import { apiKeyManager } from '@/lib/api-key-manager'
import { getAIProviderLogoWithFallback } from '@/components/ui/ai-logos'

const PROVIDERS = [
  {
    id: 'openai',
    name: 'OpenAI',
    placeholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
    models: ['GPT-4', 'GPT-3.5', 'DALL-E', 'Whisper']
  },
  {
    id: 'claude',
    name: 'Claude (Anthropic)',
    placeholder: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/account/keys',
    models: ['Claude 3 Opus', 'Claude 3 Sonnet', 'Claude 3 Haiku']
  },
  {
    id: 'gemini',
    name: 'Gemini (Google)',
    placeholder: 'AIza...',
    docsUrl: 'https://makersuite.google.com/app/apikey',
    models: ['Gemini Pro', 'Gemini 1.5 Pro', 'Gemini 1.5 Flash']
  },
  {
    id: 'grok',
    name: 'Grok (xAI)',
    placeholder: 'xai-...',
    docsUrl: 'https://x.ai/api',
    models: ['Grok Beta', 'Grok-2 Beta']
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    placeholder: 'pplx-...',
    docsUrl: 'https://www.perplexity.ai/settings/api',
    models: ['Sonar Pro', 'Sonar', 'Codellama']
  },
  {
    id: 'cohere',
    name: 'Cohere',
    placeholder: 'co-...',
    docsUrl: 'https://dashboard.cohere.ai/api-keys',
    models: ['Command', 'Command R', 'Command R+']
  },
  {
    id: 'mistral',
    name: 'Mistral',
    placeholder: 'mk-...',
    docsUrl: 'https://console.mistral.ai/api-keys',
    models: ['Mistral Large', 'Mistral Medium', 'Mistral Small']
  },
  {
    id: 'groq',
    name: 'Groq',
    placeholder: 'gsk_...',
    docsUrl: 'https://console.groq.com/keys',
    models: ['Llama 3', 'Mixtral']
  }
]



export default function OnboardingApiSetup() {
  const router = useRouter()
  const { keys, saveKey, deleteKey, testKey, isLoading, refreshKeys } = useApiKeysContext()
  const [activeTab, setActiveTab] = useState('manual')
  const [bulkImport, setBulkImport] = useState('')
  const [stagedKeys, setStagedKeys] = useState<Record<string, string>>({})
  const [bulkSaving, setBulkSaving] = useState(false)

  // Calculate progress based on persisted keys
  const validSavedKeysCount = Array.from(keys.values()).filter(k => k.isValid).length
  const progress = Math.min((validSavedKeysCount / 4) * 100, 100) // Goal: 4 keys

  const handleBulkImport = async () => {
    const lines = bulkImport.split('\n').filter(line => line.trim())
    const detected: Record<string, string> = {}
    let count = 0

    for (const line of lines) {
      const trimmed = line.trim()

      // Simple heuristic detection (can be improved)
      if (trimmed.startsWith('sk-') && !trimmed.startsWith('sk-ant-')) detected['openai'] = trimmed
      else if (trimmed.startsWith('sk-ant-')) detected['claude'] = trimmed
      else if (trimmed.startsWith('AIza')) detected['gemini'] = trimmed
      else if (trimmed.startsWith('pplx-')) detected['perplexity'] = trimmed
      else if (trimmed.startsWith('xai-')) detected['grok'] = trimmed
      else if (trimmed.startsWith('co-')) detected['cohere'] = trimmed
      else if (trimmed.startsWith('mk-')) detected['mistral'] = trimmed
      else if (trimmed.startsWith('gsk_')) detected['groq'] = trimmed

      if (Object.keys(detected).length > count) count++
    }

    if (count > 0) {
      setStagedKeys(prev => ({ ...prev, ...detected }))
      setBulkImport('')
      setActiveTab('manual')
      toast.success(`Imported ${count} keys to manual entry. Please review and save them.`)
    } else {
      toast.error('No recognizable API keys found')
    }
  }

  const handleSaveAllStaged = async () => {
    const entries = Object.entries(stagedKeys)
    if (entries.length === 0) return

    setBulkSaving(true)
    let savedCount = 0

    try {
      for (const [provider, key] of entries) {
        // Validate first? useApiKeys.saveKey calls POST which validates.
        // But we want to ensure we don't save garbage.
        // Let's rely on saveKey which validates backend.
        const success = await saveKey(provider as Provider, key)
        if (success) {
          savedCount++
          setStagedKeys(prev => {
            const next = { ...prev }
            delete next[provider]
            return next
          })
        }
      }

      if (savedCount > 0) {
        toast.success(`Successfully saved ${savedCount} keys!`)
      }
    } finally {
      setBulkSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 transition-colors duration-300">
      <div className="container max-w-4xl mx-auto py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Set Up Your AI Keys</h1>
            {isLoading && <Loader2 className="animate-spin text-gray-400" />}
          </div>
          <p className="text-gray-400 mb-6">
            Connect your AI providers to unlock capabilities. Keys are encrypted and stored securely.
          </p>

          <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-800 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-300">Setup Progress ({validSavedKeysCount} Connected)</span>
              <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2 bg-gray-800" />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-gray-900 border border-gray-800">
            <TabsTrigger value="manual" className="data-[state=active]:bg-gray-800 data-[state=active]:text-gray-100 text-gray-400">Provider Keys</TabsTrigger>
            <TabsTrigger value="bulk" className="data-[state=active]:bg-gray-800 data-[state=active]:text-gray-100 text-gray-400">Bulk Import</TabsTrigger>
          </TabsList>

          <TabsContent value="manual" className="space-y-4">
            <div className="rounded-lg border border-gray-800 bg-gray-950 overflow-hidden divide-y divide-gray-800">
              {/* Table Header (Desktop) */}
              <div className="hidden md:grid grid-cols-[250px_1fr_130px] gap-4 p-4 bg-gray-900/50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div>Provider</div>
                <div>API Key Configuration</div>
                <div className="text-right">Status</div>
              </div>

              {/* Provider Rows */}
              <div className="divide-y divide-gray-800">
                {PROVIDERS.map(provider => (
                  <div key={provider.id}>
                    <ApiKeyCard
                      provider={{
                        ...provider,
                        logo: getAIProviderLogoWithFallback(provider.id, "w-5 h-5")
                      } as any}
                      existingKey={keys.get(provider.id as Provider)}
                      onSave={async (key) => {
                        const success = await saveKey(provider.id as Provider, key)
                        if (success) {
                          setStagedKeys(prev => {
                            const next = { ...prev }
                            delete next[provider.id]
                            return next
                          })
                        }
                        return success
                      }}
                      onTest={() => testKey(provider.id as Provider)}
                      onDelete={() => deleteKey(provider.id as Provider)}
                    />
                    {/* Staged key indicator handled inside card or ignored for now? */}
                    {/* If I move Staged Key indicator inside, it's cleaner. */}
                  </div>
                ))}
              </div>
            </div>

            {Object.keys(stagedKeys).length > 0 && (
              <div className="fixed bottom-8 right-8 z-50 animate-in fade-in slide-in-from-bottom-4">
                <Button
                  size="lg"
                  className="shadow-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-none"
                  onClick={handleSaveAllStaged}
                  disabled={bulkSaving}
                >
                  {bulkSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <SaveAll className="mr-2 h-4 w-4" />}
                  Save {Object.keys(stagedKeys).length} Staged Keys
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="bulk" className="space-y-4">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-gray-100">Bulk Import</CardTitle>
                <CardDescription className="text-gray-400">Paste multiple keys (one per line). formats: sk-..., sk-ant-..., AIza..., etc.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <textarea
                  className="w-full h-40 p-3 border rounded-lg font-mono text-sm bg-gray-950/50 border-gray-700 text-gray-100 focus:outline-none focus:border-purple-500/50 transition-colors"
                  placeholder="sk-..."
                  value={bulkImport}
                  onChange={(e) => setBulkImport(e.target.value)}
                />
                <Button onClick={handleBulkImport} disabled={!bulkImport.trim()} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-200">
                  <Upload className="w-4 h-4 mr-2" />
                  Parse & Stage Keys
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-between mt-8">
          <Button variant="ghost" onClick={() => router.push('/onboarding')} className="text-gray-400 hover:text-gray-100 hover:bg-gray-800">Back</Button>
          <Button
            onClick={() => router.push('/onboarding/complete')}
            className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-900/20 border-none"
            disabled={validSavedKeysCount === 0}
          >
            Continue <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  )
}