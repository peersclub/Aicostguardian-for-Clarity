'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { Save, Download, Copy, Check, FileCode, Maximize2, Minimize2 } from 'lucide-react';
import type * as MonacoEditor from 'monaco-editor';

interface CodeEditorProps {
  owner: string;
  repo: string;
  filePath: string;
  branch?: string;
  onSave?: (content: string, message: string) => Promise<void>;
  readOnly?: boolean;
}

export default function CodeEditor({
  owner,
  repo,
  filePath,
  branch = 'main',
  onSave,
  readOnly = false,
}: CodeEditorProps) {
  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCommitDialog, setShowCommitDialog] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const editorRef = useRef<MonacoEditor.editor.IStandaloneCodeEditor | null>(null);

  const loadFile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/code-mode/repositories/${owner}/${repo}/contents?path=${encodeURIComponent(filePath)}&ref=${branch}`
      );

      if (!response.ok) {
        throw new Error('Failed to load file');
      }

      const data = await response.json();

      if (data.content && data.type === 'file') {
        // Decode base64 content
        const decoded = atob(data.content);
        setContent(decoded);
        setOriginalContent(decoded);
      }
    } catch (error) {
      console.error('Failed to load file:', error);
    } finally {
      setLoading(false);
    }
  }, [owner, repo, filePath, branch]);

  useEffect(() => {
    loadFile();
  }, [loadFile]);

  const handleEditorDidMount = (
    editor: MonacoEditor.editor.IStandaloneCodeEditor,
    monaco: Monaco
  ) => {
    editorRef.current = editor;

    // Configure editor theme
    monaco.editor.defineTheme('custom-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1f2937',
        'editor.lineHighlightBackground': '#374151',
        'editorLineNumber.foreground': '#6b7280',
        'editorLineNumber.activeForeground': '#818cf8',
        'editor.selectionBackground': '#4f46e5',
        'editor.inactiveSelectionBackground': '#4f46e530',
      },
    });

    monaco.editor.setTheme('custom-dark');
  };

  const getLanguage = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase();

    const languageMap: Record<string, string> = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      go: 'go',
      rs: 'rust',
      swift: 'swift',
      rb: 'ruby',
      php: 'php',
      html: 'html',
      css: 'css',
      scss: 'scss',
      json: 'json',
      yaml: 'yaml',
      yml: 'yaml',
      md: 'markdown',
      xml: 'xml',
      sql: 'sql',
      sh: 'shell',
      bash: 'shell',
    };

    return languageMap[ext || ''] || 'plaintext';
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filePath.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSave = async () => {
    if (!commitMessage.trim()) {
      alert('Please enter a commit message');
      return;
    }

    try {
      setSaving(true);
      await onSave?.(content, commitMessage);
      setOriginalContent(content);
      setShowCommitDialog(false);
      setCommitMessage('');
    } catch (error) {
      console.error('Failed to save:', error);
      alert('Failed to save file. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = content !== originalContent;

  return (
    <div
      className={`flex flex-col bg-gray-900/50 rounded-lg border border-gray-700 ${
        isFullscreen ? 'fixed inset-0 z-50' : 'h-full'
      }`}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <FileCode className="w-5 h-5 text-indigo-400" />
          <span className="text-white font-medium truncate max-w-md">{filePath}</span>
          {hasChanges && !readOnly && (
            <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded border border-yellow-500/30">
              Modified
            </span>
          )}
          {readOnly && (
            <span className="text-xs px-2 py-1 bg-gray-500/20 text-gray-400 rounded border border-gray-500/30">
              Read-only
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
            title="Copy content"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={handleDownload}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
            title="Download file"
          >
            <Download className="w-4 h-4" />
          </button>

          {!readOnly && hasChanges && (
            <button
              onClick={() => setShowCommitDialog(true)}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          )}

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-400">Loading file...</span>
          </div>
        ) : (
          <Editor
            height="100%"
            language={getLanguage(filePath)}
            value={content}
            onChange={(value) => setContent(value || '')}
            onMount={handleEditorDidMount}
            options={{
              readOnly,
              minimap: { enabled: true },
              fontSize: 14,
              lineNumbers: 'on',
              rulers: [80, 120],
              wordWrap: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              insertSpaces: true,
              bracketPairColorization: { enabled: true },
              padding: { top: 16, bottom: 16 },
            }}
          />
        )}
      </div>

      {/* Commit Dialog */}
      {showCommitDialog && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-white mb-4">Commit Changes</h3>

            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">
                Commit message <span className="text-red-400">*</span>
              </label>
              <textarea
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="Update file..."
                rows={3}
                className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none resize-none"
              />
            </div>

            <div className="bg-gray-800/50 rounded-lg p-3 mb-4">
              <p className="text-sm text-gray-400 mb-1">Changes:</p>
              <p className="text-sm text-white font-mono truncate">{filePath}</p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCommitDialog(false);
                  setCommitMessage('');
                }}
                disabled={saving}
                className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !commitMessage.trim()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Committing...' : 'Commit Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
