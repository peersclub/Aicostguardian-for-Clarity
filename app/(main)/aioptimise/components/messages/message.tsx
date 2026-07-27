'use client';

import { useState, memo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  User,
  Bot,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Copy,
  Edit,
  Trash2,
  Pin,
  Bookmark,
  MoreVertical,
  MessageSquare,
  Sparkles,
  DollarSign,
  Clock,
  ChevronDown,
  ChevronUp,
  Info,
  Leaf,
  FileText,
  Loader2,
  AlertCircle,
  Share,
  CornerUpRight,
  Smile,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Co2Badge } from '@/components/co2/Co2Badge';
import { MessageStatus } from './message-status';
import { ForwardDialog } from './forward-dialog';
import { formatDate, getProviderIcon, formatFileSize } from '../../utils';
import { Message } from '../../types';
import { getUserColorStyles } from '@/lib/color-utils';

interface MessageComponentProps {
  message: Message;
  user?: any; // Session user for avatar
  isHighlighted?: boolean;
  onRegenerate?: () => void;
  onFeedback?: (feedback: 'positive' | 'negative') => void;
  onCopy?: (content: string) => void;
  onEdit?: (message: Message) => void;
  onDelete?: (messageId: string) => void;
  onPin?: (messageId: string) => void;
  onSave?: (messageId: string) => void;
  onReply?: (message: Message) => void;
  onReaction?: (messageId: string, emoji: string) => void;
  onRemind?: (messageId: string) => void;
  onMessageStatusClick?: (message: Message) => void;
  onRetry?: (messageId: string) => void;
  onUserClick?: (username: string) => void;
}


export function MessageComponent({
  message,
  user,
  isHighlighted,
  onRegenerate,
  onFeedback,
  onCopy,
  onEdit,
  onDelete,
  onPin,
  onSave,
  onReply,
  onReaction,
  onRemind,
  onMessageStatusClick,
  onRetry,
  onUserClick
}: MessageComponentProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showForwardDialog, setShowForwardDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isReactionOpen, setIsReactionOpen] = useState(false);

  const handleCopy = () => {
    if (onCopy) {
      onCopy(message.content);
    } else {
      navigator.clipboard.writeText(message.content);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const status = message.status === 'sending' ? 'sending' :
    message.status === 'streaming' ? 'sending' :
      message.status === 'error' ? 'error' :
        'read';

  // Get distinct color styles if it's a user message
  // Use message.userId if available (best for history), fallback to user.id (session user)
  const messageUserId = message.userId || (isUser ? user?.id : undefined);
  const colorStyles = messageUserId ? getUserColorStyles(messageUserId) : undefined;

  if (isSystem) {
    return (
      <div className="flex justify-center mb-6">
        <div className="bg-gray-800/30 text-gray-400 text-xs py-1 px-4 rounded-full border border-gray-700/50">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className={cn(
      "mb-6 flex",
      isUser ? "justify-end" : "justify-start",
      isHighlighted && "ring-2 ring-indigo-500 bg-indigo-500/10 rounded-xl p-2"
    )}>
      <div className={cn(
        "max-w-[85%] rounded-xl relative group transition-colors duration-200",
        message.status === 'error'
          ? "bg-red-500/10 text-red-200 border border-red-500/50 mr-12 p-4"
          : isUser
            ? cn(
              "ml-12 p-4 border",
              colorStyles ? `${colorStyles.bg} ${colorStyles.border} ${colorStyles.text}` : "bg-indigo-600 text-white"
            )
            : "bg-gray-800/50 text-gray-100 border border-gray-700 mr-12 p-4"
      )}>
        {message.isPinned && (
          <div className="absolute -top-2 -right-2 bg-indigo-500 text-white p-1 rounded-full shadow-lg z-10 ring-2 ring-gray-900">
            <Pin className="w-3 h-3" />
          </div>
        )}

        {/* Sending/Failed Status Indicator for User Messages */}
        {isUser && (message.status === 'sending' || message.status === 'failed') && (
          <div className={cn(
            "absolute -bottom-6 right-0 flex items-center gap-2 text-xs",
            message.status === 'failed' ? "text-red-400" : "text-gray-400"
          )}>
            {message.status === 'sending' && (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Sending...</span>
              </>
            )}
            {message.status === 'failed' && (
              <>
                <AlertCircle className="w-3 h-3" />
                <span>Failed to send</span>
                {onRetry && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-5 px-2 text-xs text-red-400 hover:text-red-300"
                    onClick={() => onRetry(message.id)}
                  >
                    <RefreshCw className="w-3 h-3 mr-1" />
                    Retry
                  </Button>
                )}
              </>
            )}
          </div>
        )}


        {/* Header */}
        <div className="flex flex-col gap-1 mb-2">
          {/* Forwarded Indicator */}
          {message.isForwarded && (
            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 ml-1 mb-1 italic">
              <CornerUpRight className="w-3 h-3" />
              <span>
                Forwarded
                {message.metadata?.originalAuthorName && (
                  <> from <span className="font-semibold not-italic text-gray-300">{message.metadata.originalAuthorName}</span></>
                )}
                {message.metadata?.originalTimestamp && (
                  <> • {formatDistanceToNow(new Date(message.metadata.originalTimestamp), { addSuffix: true })}</>
                )}
              </span>
              {message.forwardCount && message.forwardCount > 5 && (
                <span className="flex items-center gap-1 text-amber-500 font-semibold not-italic ml-2">
                  <AlertCircle className="w-3 h-3" />
                  Highly forwarded
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <Avatar className={cn(
              "h-6 w-6",
              isUser ? `border-2 ${colorStyles?.border || 'border-indigo-500'}` : "bg-gray-700/50"
            )}>
              {isUser ? (
                <>
                  <AvatarImage src={user?.image} />
                  <AvatarFallback className={cn("text-[10px]", colorStyles?.bg, colorStyles?.text)}>
                    {user?.name?.[0]?.toUpperCase() || <User className="w-3 h-3" />}
                  </AvatarFallback>
                </>
              ) : (
                <AvatarFallback className="bg-transparent">
                  {(message.provider || message.selectedProvider) ? getProviderIcon(message.provider || message.selectedProvider || 'anthropic', "w-4 h-4") : <Bot className="w-4 h-4" />}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium">
                {isUser ? (
                  <div className="flex items-center gap-2">
                    <span className={cn(colorStyles?.text)}>{user?.name || 'You'}</span>
                    {user?.statusEmoji && (
                      <span className="text-sm" title={user.statusText || 'Status'}>
                        {user.statusEmoji}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span>{typeof message.selectedModel === 'string' ? message.selectedModel : message.selectedModel?.name || message.model || 'Unknown Model'}</span>
                    {(message.provider || message.selectedProvider) && (
                      <div className="flex items-center gap-1 text-gray-400">
                        <span className="text-[10px]">via</span>
                        {getProviderIcon(message.selectedProvider || message.provider || 'anthropic', "w-3 h-3")}
                      </div>
                    )}
                  </div>
                )}
              </span>
              <span className="text-[10px] text-gray-400">
                {formatDate(message.timestamp)}
              </span>
              {isUser && (
                <div
                  className="ml-2 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMessageStatusClick?.(message);
                  }}
                >
                  <MessageStatus status={status} />
                </div>
              )}
            </div>
          </div>

          {/* Metrics Header for AI Messages */}
          {!isUser && (
            <div className="flex items-center gap-3 text-[10px] text-gray-400 ml-8">
              {message.latency && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{message.latency}ms</span>
                </div>
              )}
              {message.cost !== undefined && message.cost !== null && (
                <div className="flex items-center gap-1">
                  <DollarSign className="w-3 h-3" />
                  <span>${message.cost.toFixed(5)}</span>
                </div>
              )}
              {message.totalTokens !== undefined && (
                <div className="flex items-center gap-1">
                  <span>{message.totalTokens} tokens</span>
                </div>
              )}
              {message.co2EmissionsGrams !== undefined && message.co2EmissionsGrams !== null && (
                <div className="flex items-center gap-1">
                  <Co2Badge
                    co2Grams={message.co2EmissionsGrams}
                    showSavings={message.co2SavedGrams ?? undefined}
                    size="sm"
                    showEquivalent={false}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="prose prose-invert max-w-none text-sm">
          <ReactMarkdown
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '');
                return !inline && match ? (
                  <div className="relative group">
                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-gray-400 hover:text-white bg-gray-800/50"
                        onClick={() => onCopy && onCopy(String(children).replace(/\n$/, ''))}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <code className={cn("bg-gray-800 rounded px-1 py-0.5", className)} {...props}>
                    {children}
                  </code>
                );
              },
              p({ children }: any) {
                return (
                  <p className="mb-2 last:mb-0">
                    {Array.isArray(children)
                      ? children.map((child: any, i: number) => {
                        if (typeof child === 'string') {
                          // Match @username (alphanumeric, underscores, dots)
                          // We split by the regex capturing group to keep the mentions
                          const parts = child.split(/(@[a-zA-Z0-9_.]+)/g);
                          return parts.map((part, j) => {
                            if (part.startsWith('@') && part.length > 1) {
                              return (
                                <span
                                  key={`${i}-${j}`}
                                  className="text-indigo-400 dark:text-indigo-300 font-semibold cursor-pointer hover:underline bg-indigo-500/10 rounded-sm px-0.5"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    // Remove @ and call handler
                                    if (onUserClick) onUserClick(part.substring(1));
                                  }}
                                >
                                  {part}
                                </span>
                              );
                            }
                            return part;
                          });
                        }
                        return child;
                      })
                      : children
                    }
                  </p>
                );
              }
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Details/Context Panel from original MessageComponent - Collapsible */}
        {!isUser && (message.metadata?.modelReason || message.co2Equivalents) && (
          <>
            <div className="mt-2 text-[10px] flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-gray-500 hover:text-gray-300"
                onClick={() => setShowDetails(!showDetails)}
              >
                <Info className="h-3 w-3 mr-1" />
                {showDetails ? "Hide Details" : "Show Impact Details"}
              </Button>
            </div>

            {showDetails && (
              <div className="mt-2 p-3 bg-gray-900/50 rounded-lg text-xs space-y-2 animate-in fade-in slide-in-from-top-1">
                {message.metadata?.modelReason && (
                  <div className="flex items-center gap-2 text-indigo-300">
                    <Sparkles className="h-3 w-3" />
                    <span>{message.metadata.modelReason}</span>
                  </div>
                )}
                {message.co2Equivalents && (
                  <div className="text-gray-400 border-t border-gray-700/50 pt-2 mt-2">
                    <div className="flex items-center gap-1 mb-1 text-emerald-400">
                      <Leaf className="h-3 w-3" />
                      <span>Environmental Impact Equivalent:</span>
                    </div>
                    <ul className="list-disc list-inside pl-1 space-y-0.5">
                      <li>{message.co2Equivalents.phoneCharges.toFixed(1)} phone charges</li>
                      <li>{message.co2Equivalents.kmDriving.toFixed(3)} km driving</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center gap-2 bg-gray-900/50 rounded-lg p-2 text-xs border border-gray-700/50"
              >
                {attachment.type === 'image' ? (
                  <div className="relative w-16 h-16 rounded overflow-hidden">
                    <img src={attachment.url} alt={attachment.name} className="object-cover w-full h-full" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded bg-gray-800 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-gray-400" />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="font-medium truncate max-w-[150px]">{attachment.name}</span>
                  <span className="text-gray-500">{formatFileSize(attachment.size ?? 0)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reactions Display */}
        {message.reactions && message.reactions.length > 0 && (
          <div className={cn("mt-2 flex flex-wrap gap-1.5", isUser ? "justify-end" : "justify-start")}>
            {message.reactions.map((reaction) => (
              <button
                key={reaction.emoji}
                onClick={() => onReaction && onReaction(message.id, reaction.emoji)}
                className={cn(
                  "flex items-center gap-1 px-2 py-0.5 text-xs rounded-full border transition-colors",
                  reaction.hasReacted
                    ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/30"
                    : "bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-gray-300"
                )}
                title={reaction.users.map(u => u.name).join(', ')}
              >
                <span>{reaction.emoji}</span>
                <span className="font-medium">{reaction.count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Actions Overlay */}
        <div className={cn(
          "absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-gray-900/80 rounded-lg p-1 backdrop-blur-sm",
          isReactionOpen && "opacity-100"
        )}>
          {onReaction && (
            <Popover open={isReactionOpen} onOpenChange={setIsReactionOpen}>
              <PopoverTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 text-gray-400 hover:text-white"
                >
                  <Smile className="w-3 h-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-2 bg-white dark:bg-gray-900 border-gray-700" align="end">
                <div className="flex gap-1.5">
                  {['👍', '👎', '❤️', '😂', '😮', '😢', '🔥', '🎉'].map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => {
                        onReaction(message.id, emoji)
                        setIsReactionOpen(false)
                      }}
                      className="p-1.5 hover:bg-gray-800 rounded text-xl transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          )}
          {onReply && (
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 text-gray-400 hover:text-white"
              onClick={() => onReply(message)}
            >
              <MessageSquare className="w-3 h-3" />
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" className="h-6 w-6 text-gray-400 hover:text-white">
                <MoreVertical className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleCopy()}>
                <Copy className="w-4 h-4 mr-2" />
                Copy Text
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowForwardDialog(true)}>
                <CornerUpRight className="w-4 h-4 mr-2" />
                Forward
              </DropdownMenuItem>
              {onPin && (
                <DropdownMenuItem onClick={() => onPin(message.id)}>
                  <Pin className="w-4 h-4 mr-2" />
                  Pin Message
                </DropdownMenuItem>
              )}
              {onSave && (
                <DropdownMenuItem onClick={() => onSave(message.id)}>
                  <Bookmark className="w-4 h-4 mr-2" />
                  Save Message
                </DropdownMenuItem>
              )}
              {onRemind && (
                <DropdownMenuItem onClick={() => onRemind(message.id)}>
                  <Clock className="w-4 h-4 mr-2" />
                  Remind Me
                </DropdownMenuItem>
              )}
              {onRegenerate && !isUser && (
                <DropdownMenuItem onClick={onRegenerate}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate
                </DropdownMenuItem>
              )}
              {isUser && (
                <>
                  <DropdownMenuSeparator className="bg-gray-700" />
                  {onEdit && (
                    <DropdownMenuItem onClick={() => onEdit(message)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      className="text-red-400 focus:text-red-400"
                      onClick={() => onDelete(message.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  )}
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {showForwardDialog && (
        <ForwardDialog
          isOpen={showForwardDialog}
          onClose={() => setShowForwardDialog(false)}
          messageId={message.id}
          currentThreadId={message.threadId || ''}
        />
      )}
    </div>
  );
}

export const MemoizedMessageComponent = memo(MessageComponent);