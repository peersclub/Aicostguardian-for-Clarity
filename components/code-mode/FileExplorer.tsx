'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Folder,
  FolderOpen,
  File,
  FileCode,
  FileText,
  FileJson,
  ChevronRight,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'dir';
  sha: string;
  size?: number;
  children?: FileNode[];
  isExpanded?: boolean;
  isLoading?: boolean;
}

interface FileExplorerProps {
  owner: string;
  repo: string;
  branch?: string;
  onSelectFile?: (file: FileNode) => void;
  selectedFilePath?: string;
}

export default function FileExplorer({
  owner,
  repo,
  branch = 'main',
  onSelectFile,
  selectedFilePath,
}: FileExplorerProps) {
  const [rootNodes, setRootNodes] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sortNodes = useCallback((nodes: FileNode[]): FileNode[] => {
    return [...nodes].sort((a, b) => {
      // Directories first
      if (a.type !== b.type) {
        return a.type === 'dir' ? -1 : 1;
      }
      // Then alphabetically
      return a.name.localeCompare(b.name);
    });
  }, []);

  const updateNodeChildren = useCallback((path: string, children: FileNode[]) => {
    const updateNodes = (nodes: FileNode[]): FileNode[] => {
      return nodes.map((node) => {
        if (node.path === path) {
          return {
            ...node,
            children,
            isExpanded: true,
            isLoading: false,
          };
        }
        if (node.children) {
          return {
            ...node,
            children: updateNodes(node.children),
          };
        }
        return node;
      });
    };

    setRootNodes(updateNodes(rootNodes));
  }, [rootNodes]);

  const loadDirectory = useCallback(async (path: string = '') => {
    try {
      if (!path) setLoading(true);

      const response = await fetch(
        `/api/code-mode/repositories/${owner}/${repo}/contents?path=${encodeURIComponent(path)}&ref=${branch}`
      );

      if (!response.ok) {
        throw new Error('Failed to load directory');
      }

      const data = await response.json();

      if (!path) {
        // Root directory
        setRootNodes(sortNodes(data.contents || []));
      } else {
        // Nested directory - update the specific node
        updateNodeChildren(path, sortNodes(data.contents || []));
      }

      setError(null);
    } catch (err) {
      console.error('Failed to load directory:', err);
      setError(err instanceof Error ? err.message : 'Failed to load directory');
    } finally {
      setLoading(false);
    }
  }, [owner, repo, branch, sortNodes, updateNodeChildren]);

  useEffect(() => {
    loadDirectory('');
  }, [loadDirectory]);

  const toggleDirectory = async (node: FileNode) => {
    if (node.type !== 'dir') return;

    if (node.isExpanded) {
      // Collapse
      const collapseNode = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((n) => {
          if (n.path === node.path) {
            return { ...n, isExpanded: false };
          }
          if (n.children) {
            return { ...n, children: collapseNode(n.children) };
          }
          return n;
        });
      };
      setRootNodes(collapseNode(rootNodes));
    } else {
      // Expand - load children if not loaded
      if (!node.children) {
        // Mark as loading
        const markLoading = (nodes: FileNode[]): FileNode[] => {
          return nodes.map((n) => {
            if (n.path === node.path) {
              return { ...n, isLoading: true, isExpanded: true };
            }
            if (n.children) {
              return { ...n, children: markLoading(n.children) };
            }
            return n;
          });
        };
        setRootNodes(markLoading(rootNodes));

        // Load directory contents
        await loadDirectory(node.path);
      } else {
        // Just expand
        const expandNode = (nodes: FileNode[]): FileNode[] => {
          return nodes.map((n) => {
            if (n.path === node.path) {
              return { ...n, isExpanded: true };
            }
            if (n.children) {
              return { ...n, children: expandNode(n.children) };
            }
            return n;
          });
        };
        setRootNodes(expandNode(rootNodes));
      }
    }
  };

  const handleFileClick = (node: FileNode) => {
    if (node.type === 'file') {
      onSelectFile?.(node);
    }
  };

  const getFileIcon = (fileName: string, isDirectory: boolean) => {
    if (isDirectory) {
      return { icon: Folder, color: 'text-blue-400' };
    }

    const ext = fileName.split('.').pop()?.toLowerCase();

    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
      case 'py':
      case 'java':
      case 'cpp':
      case 'c':
      case 'go':
      case 'rs':
      case 'swift':
        return { icon: FileCode, color: 'text-green-400' };
      case 'json':
      case 'yaml':
      case 'yml':
      case 'xml':
        return { icon: FileJson, color: 'text-yellow-400' };
      case 'md':
      case 'txt':
      case 'doc':
      case 'docx':
        return { icon: FileText, color: 'text-gray-400' };
      default:
        return { icon: File, color: 'text-gray-400' };
    }
  };

  const renderNode = (node: FileNode, depth: number = 0) => {
    const isSelected = selectedFilePath === node.path;
    const { icon: Icon, color } = getFileIcon(node.name, node.type === 'dir');
    const isExpanded = node.isExpanded;

    return (
      <div key={node.path}>
        <div
          onClick={() => {
            if (node.type === 'dir') {
              toggleDirectory(node);
            } else {
              handleFileClick(node);
            }
          }}
          className={`flex items-center gap-2 py-2 px-3 rounded cursor-pointer transition-colors ${
            isSelected
              ? 'bg-indigo-500/20 text-white'
              : 'hover:bg-gray-700/50 text-gray-300'
          }`}
          style={{ paddingLeft: `${depth * 20 + 12}px` }}
        >
          {node.type === 'dir' && (
            <div className="w-4 h-4 flex-shrink-0">
              {node.isLoading ? (
                <RefreshCw className="w-4 h-4 text-gray-400 animate-spin" />
              ) : isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
            </div>
          )}

          {node.type === 'file' && <div className="w-4" />}

          <Icon className={`w-4 h-4 flex-shrink-0 ${color}`} />

          <span className="truncate text-sm">{node.name}</span>

          {node.type === 'file' && node.size !== undefined && (
            <span className="text-xs text-gray-500 ml-auto">
              {formatBytes(node.size)}
            </span>
          )}
        </div>

        {node.type === 'dir' && isExpanded && node.children && (
          <div>{node.children.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
        <span className="ml-3 text-white">Loading files...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-400 mb-3">{error}</p>
        <button
          onClick={() => loadDirectory('')}
          className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1 max-h-[600px] overflow-y-auto">
      {rootNodes.length === 0 ? (
        <div className="text-center py-12">
          <Folder className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No files found</p>
        </div>
      ) : (
        rootNodes.map((node) => renderNode(node))
      )}
    </div>
  );
}
