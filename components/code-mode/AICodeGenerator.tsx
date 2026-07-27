'use client';

import { useState } from 'react';
import { Sparkles, X, AlertCircle, CheckCircle, Loader2, Copy, Download } from 'lucide-react';

interface AICodeGeneratorProps {
  language?: string;
  fileName?: string;
  existingCode?: string;
  onGenerate?: (code: string, explanation: string) => void;
  onCancel?: () => void;
}

export default function AICodeGenerator({
  language = 'javascript',
  fileName,
  existingCode,
  onGenerate,
  onCancel,
}: AICodeGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    code: string;
    explanation: string;
    suggestions?: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a description of what you want to generate');
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      const response = await fetch('/api/code-mode/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          language,
          context: context || undefined,
          existingCode: existingCode || undefined,
          fileName: fileName || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate code');
      }

      setResult({
        code: data.code,
        explanation: data.explanation,
        suggestions: data.suggestions,
      });
    } catch (err) {
      console.error('Generate code error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate code');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (result?.code) {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (result?.code) {
      const blob = new Blob([result.code], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `generated-code.${language}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleUseCode = () => {
    if (result && onGenerate) {
      onGenerate(result.code, result.explanation);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-lg border border-violet-500/30">
              <Sparkles className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">AI Code Generator</h2>
              <p className="text-sm text-gray-400">
                {existingCode ? 'Modify existing code' : 'Generate new code'} • {language}
              </p>
            </div>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!result ? (
            <div className="space-y-4">
              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Prompt */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  What do you want to generate? <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., Create a function that validates email addresses and returns true if valid"
                  rows={4}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none resize-none"
                />
              </div>

              {/* Context */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Additional Context (Optional)
                </label>
                <textarea
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="E.g., This will be used in a React component for a login form"
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none resize-none"
                />
              </div>

              {existingCode && (
                <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600">
                  <p className="text-sm text-gray-400 mb-2">Existing code to modify:</p>
                  <pre className="text-xs text-gray-300 font-mono overflow-x-auto max-h-40">
                    {existingCode.substring(0, 500)}
                    {existingCode.length > 500 && '...'}
                  </pre>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4">
                {onCancel && (
                  <button
                    onClick={onCancel}
                    disabled={generating}
                    className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={handleGenerate}
                  disabled={generating || !prompt.trim()}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg hover:from-violet-700 hover:to-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Code
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Success */}
              <div className="flex items-start gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-green-400 font-medium mb-1">Code Generated Successfully!</p>
                  <p className="text-sm text-gray-400">{result.explanation}</p>
                </div>
              </div>

              {/* Generated Code */}
              <div className="bg-gray-800/50 rounded-lg border border-gray-600">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-600">
                  <span className="text-sm font-medium text-white">Generated Code</span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
                      title="Copy code"
                    >
                      {copied ? (
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
                      title="Download code"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <pre className="p-4 text-sm text-gray-300 font-mono overflow-x-auto max-h-96">
                  {result.code}
                </pre>
              </div>

              {/* Suggestions */}
              {result.suggestions && result.suggestions.length > 0 && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-400 mb-2">💡 Suggestions:</p>
                  <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
                    {result.suggestions.map((suggestion, idx) => (
                      <li key={idx}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setResult(null)}
                  className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
                >
                  Generate Different Code
                </button>
                {onGenerate && (
                  <button
                    onClick={handleUseCode}
                    className="px-6 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg hover:from-violet-700 hover:to-purple-700 transition-colors"
                  >
                    Use This Code
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
