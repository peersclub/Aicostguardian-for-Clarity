'use client';

import { useState } from 'react';
import { Shield, X, AlertCircle, AlertTriangle, Info, CheckCircle, Loader2, TrendingUp } from 'lucide-react';

interface CodeIssue {
  severity: 'critical' | 'warning' | 'info';
  type: string;
  line?: number;
  message: string;
  suggestion?: string;
}

interface AICodeReviewProps {
  code: string;
  language: string;
  fileName?: string;
  onClose?: () => void;
}

export default function AICodeReview({
  code,
  language,
  fileName,
  onClose,
}: AICodeReviewProps) {
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    summary: string;
    issues: CodeIssue[];
    score: number;
    suggestions: string[];
  } | null>(null);

  const handleReview = async () => {
    try {
      setReviewing(true);
      setError(null);

      const response = await fetch('/api/code-mode/ai/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          fileName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to review code');
      }

      setResult({
        summary: data.summary,
        issues: data.issues,
        score: data.score,
        suggestions: data.suggestions,
      });
    } catch (err) {
      console.error('Review code error:', err);
      setError(err instanceof Error ? err.message : 'Failed to review code');
    } finally {
      setReviewing(false);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-400" />;
      default:
        return <Info className="w-5 h-5 text-gray-400" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/10 border-red-500/30 text-red-400';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
      case 'info':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      default:
        return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Good';
    if (score >= 70) return 'Fair';
    if (score >= 60) return 'Needs Improvement';
    return 'Poor';
  };

  const groupedIssues = result?.issues.reduce((acc, issue) => {
    if (!acc[issue.severity]) {
      acc[issue.severity] = [];
    }
    acc[issue.severity].push(issue);
    return acc;
  }, {} as Record<string, CodeIssue[]>) || {};

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-lg border border-emerald-500/30">
              <Shield className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">AI Code Review</h2>
              <p className="text-sm text-gray-400">
                {fileName || 'Untitled'} • {language}
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!result && !reviewing ? (
            <div className="space-y-4">
              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  Ready to Review Your Code
                </h3>
                <p className="text-gray-400 mb-6 max-w-md mx-auto">
                  AI will analyze your code for security vulnerabilities, performance issues, best practices, and potential bugs.
                </p>
                <button
                  onClick={handleReview}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-colors"
                >
                  <Shield className="w-5 h-5" />
                  Start Review
                </button>
              </div>
            </div>
          ) : reviewing ? (
            <div className="text-center py-12">
              <Loader2 className="w-16 h-16 text-emerald-400 mx-auto mb-4 animate-spin" />
              <h3 className="text-lg font-semibold text-white mb-2">Reviewing Your Code...</h3>
              <p className="text-gray-400">This may take a moment</p>
            </div>
          ) : result ? (
            <div className="space-y-6">
              {/* Summary & Score */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 bg-gray-800/50 rounded-lg p-6 border border-gray-600">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Summary</h3>
                  <p className="text-white">{result.summary}</p>
                </div>

                <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-600 text-center">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Code Quality Score</h3>
                  <div className={`text-5xl font-bold ${getScoreColor(result.score)} mb-1`}>
                    {result.score}
                  </div>
                  <p className={`text-sm font-medium ${getScoreColor(result.score)}`}>
                    {getScoreLabel(result.score)}
                  </p>
                </div>
              </div>

              {/* Issues by Severity */}
              {result.issues.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Issues Found ({result.issues.length})
                  </h3>

                  {/* Critical */}
                  {groupedIssues.critical && groupedIssues.critical.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-red-400 uppercase">
                        Critical ({groupedIssues.critical.length})
                      </h4>
                      {groupedIssues.critical.map((issue, idx) => (
                        <div
                          key={idx}
                          className={`flex gap-3 p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}
                        >
                          {getSeverityIcon(issue.severity)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{issue.type}</span>
                              {issue.line && (
                                <span className="text-xs opacity-70">Line {issue.line}</span>
                              )}
                            </div>
                            <p className="text-sm opacity-90 mb-2">{issue.message}</p>
                            {issue.suggestion && (
                              <div className="text-sm opacity-75 mt-2 pl-4 border-l-2 border-current">
                                <span className="font-medium">Suggestion: </span>
                                {issue.suggestion}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Warning */}
                  {groupedIssues.warning && groupedIssues.warning.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-yellow-400 uppercase">
                        Warnings ({groupedIssues.warning.length})
                      </h4>
                      {groupedIssues.warning.map((issue, idx) => (
                        <div
                          key={idx}
                          className={`flex gap-3 p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}
                        >
                          {getSeverityIcon(issue.severity)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{issue.type}</span>
                              {issue.line && (
                                <span className="text-xs opacity-70">Line {issue.line}</span>
                              )}
                            </div>
                            <p className="text-sm opacity-90 mb-2">{issue.message}</p>
                            {issue.suggestion && (
                              <div className="text-sm opacity-75 mt-2 pl-4 border-l-2 border-current">
                                <span className="font-medium">Suggestion: </span>
                                {issue.suggestion}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Info */}
                  {groupedIssues.info && groupedIssues.info.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-blue-400 uppercase">
                        Info ({groupedIssues.info.length})
                      </h4>
                      {groupedIssues.info.map((issue, idx) => (
                        <div
                          key={idx}
                          className={`flex gap-3 p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}
                        >
                          {getSeverityIcon(issue.severity)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{issue.type}</span>
                              {issue.line && (
                                <span className="text-xs opacity-70">Line {issue.line}</span>
                              )}
                            </div>
                            <p className="text-sm opacity-90 mb-2">{issue.message}</p>
                            {issue.suggestion && (
                              <div className="text-sm opacity-75 mt-2 pl-4 border-l-2 border-current">
                                <span className="font-medium">Suggestion: </span>
                                {issue.suggestion}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 p-6 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  <div>
                    <p className="text-green-400 font-medium">No Issues Found!</p>
                    <p className="text-sm text-gray-400">Your code looks great.</p>
                  </div>
                </div>
              )}

              {/* General Suggestions */}
              {result.suggestions.length > 0 && (
                <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-indigo-400 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    General Improvements
                  </h3>
                  <ul className="text-sm text-gray-300 space-y-2">
                    {result.suggestions.map((suggestion, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-400 mt-1">•</span>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                <button
                  onClick={() => setResult(null)}
                  className="px-4 py-2 bg-gray-800/50 border border-gray-600 text-white rounded-lg hover:bg-gray-700/50 transition-colors"
                >
                  Review Again
                </button>
                {onClose && (
                  <button
                    onClick={onClose}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
