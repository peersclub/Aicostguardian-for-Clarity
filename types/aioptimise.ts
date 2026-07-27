/**
 * Shared TypeScript types for AIOptimise
 *
 * This is the SINGLE SOURCE OF TRUTH for all AIOptimise types.
 * Do not create duplicate type definitions elsewhere.
 */

// ============================================================================
// Provider & Model Types
// ============================================================================

export type Provider = 'openai' | 'anthropic' | 'claude' | 'gemini' | 'mistral' | 'groq' | 'perplexity' | 'grok'

export interface ModelOption {
  id: string
  name: string
  provider: Provider
  contextLength: number
  inputCost: number
  outputCost: number
  speed: 'fast' | 'medium' | 'slow'
  capabilities: string[]
  requiresApiKey?: boolean
}

// ============================================================================
// Thread Types
// ============================================================================

export type ThreadType = 'STANDARD' | 'DIRECT' | 'CHANNEL' | 'HUDDLE' | 'EXTERNAL' | 'PROJECT'

export interface ThreadCollaborator {
  id: string
  name: string
  avatar?: string
}

export interface Thread {
  id: string
  title: string
  description?: string | null
  threadType?: ThreadType
  createdAt: string
  updatedAt: string
  lastMessageAt?: string | null
  messageCount: number
  lastMessage?: string
  totalCost?: number

  // Status flags
  isPinned?: boolean
  isArchived?: boolean
  isStarred?: boolean
  isShared?: boolean
  hasExternalUsers?: boolean
  isForwardingAllowed?: boolean
  unreadCount?: number

  // Sharing
  shareId?: string | null
  sharedWith?: string[]
  sharedWithEmails?: string[]

  // Metadata
  tags?: string[]
  metadata?: any
  sectionId?: string | null
  topic?: string | null
  canvas?: string | null

  // Collaborators
  collaborators?: ThreadCollaborator[] | Collaborator[]

  // Tracking
  userId?: string
  organizationId?: string | null
  co2EmissionsGrams?: number
}

export interface CreateThreadInput {
  title: string
  description?: string
  threadType?: ThreadType
}

export interface UpdateThreadInput {
  title?: string
  description?: string
  isArchived?: boolean
  isPinned?: boolean
  isStarred?: boolean
  canvas?: string
}

// ============================================================================
// Message Types
// ============================================================================

export interface ThinkingStep {
  id: string
  title: string
  content: string
  status?: 'pending' | 'active' | 'processing' | 'complete' | null
  duration?: number
}

export interface Attachment {
  id: string
  type: 'image' | 'file' | 'code' | 'link'
  name: string
  size?: number
  url?: string
  content?: string
  mimeType?: string
  uploadProgress?: number
}

export interface Message {
  id: string
  threadId?: string
  userId?: string
  userName?: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
  createdAt?: string

  // Model info
  model?: string | null
  provider?: string | null
  selectedModel?: ModelOption | string
  selectedProvider?: Provider | string

  // Token usage
  tokens?: {
    input: number
    output: number
    total: number
  }
  totalTokens?: number | null
  promptTokens?: number | null
  completionTokens?: number | null

  // Cost and performance
  cost?: number | null
  latency?: number | null

  // CO2 tracking
  co2Emissions?: number | null
  co2EmissionsGrams?: number | null
  co2SavedGrams?: number
  energyConsumptionKwh?: number
  co2Equivalents?: {
    trees: number
    kmDriving: number
    phoneCharges: number
  }

  // Content
  attachments?: Attachment[]
  thinkingSteps?: ThinkingStep[]

  // Status
  status?: 'sending' | 'streaming' | 'complete' | 'error' | 'failed' | null
  feedback?: 'positive' | 'negative' | null
  metadata?: any

  // Forwarding
  forwardedFromId?: string | null
  forwardCount?: number
  isForwarded?: boolean

  // Reactions
  reactions?: Array<{
    emoji: string
    count: number
    hasReacted: boolean
    users: Array<{ userId: string, name?: string }>
  }>
  isPinned?: boolean
}

export interface MessagesResponse {
  messages: Message[]
  cursor?: string | null
  hasMore: boolean
  total: number
}

// ============================================================================
// Prompt Analysis Types
// ============================================================================

export interface PromptAnalysis {
  complexity: 'simple' | 'moderate' | 'complex' | 'expert'
  type: 'question' | 'code' | 'creative' | 'analysis' | 'task'
  estimatedTokens: number
  suggestedModel: string
  confidence: number
  features: string[]
  warnings?: string[]
  optimizations?: string[]
  // Legacy/Optional fields
  category?: string
  requiresContext?: boolean
  requiresWeb?: boolean
  estimatedCost?: number
}

// ============================================================================
// Collaborator Types
// ============================================================================

export type CollaboratorRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER'
export type CollaboratorStatusType = 'PENDING' | 'ACCEPTED' | 'DECLINED'

export interface Collaborator {
  id: string
  threadId?: string
  userId?: string | null
  email: string
  name?: string
  avatar?: string
  role: CollaboratorRole
  status: CollaboratorStatusType
  invitedAt?: string
  joinedAt?: string | null
  invitedBy?: string
  isOnline?: boolean
  lastSeen?: string
  isTyping?: boolean
  cursor?: { x: number; y: number }
  user?: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

export interface CollaboratorStatus {
  id: string
  name: string
  email: string
  avatar?: string
  isOnline: boolean
  lastSeen: string
  isTyping: boolean
  cursor?: { x: number; y: number }
}

export interface AddCollaboratorInput {
  email: string
  role: CollaboratorRole
}

export interface UpdateCollaboratorInput {
  role?: CollaboratorRole
  status?: CollaboratorStatusType
}

// ============================================================================
// Context Types
// ============================================================================

export interface ContextData {
  id: string
  threadId: string
  type: 'file' | 'url' | 'text' | 'code'
  content: string
  metadata?: {
    filename?: string
    language?: string
    url?: string
    title?: string
    size?: number
  }
  tokens?: number
  createdAt: string
}

export interface ContextCompression {
  threadId: string
  originalTokens: number
  compressedTokens: number
  compressionRatio: number
  summary: string
  keyPoints: string[]
  entities: string[]
  generatedAt: string
}

export interface ContextMetadata {
  totalItems: number
  totalTokens: number
  types: Record<string, number>
  lastUpdated: string
}

// ============================================================================
// Draft Types
// ============================================================================

export interface Draft {
  id: string
  content: string
  threadId?: string | null
  userId: string
  createdAt: string
  updatedAt: string
  reminderAt?: string | null
}

export interface CreateDraftInput {
  content: string
  threadId?: string
  reminderAt?: string
}

export interface UpdateDraftInput {
  content?: string
  threadId?: string
  reminderAt?: string
}

// ============================================================================
// Query/Filter Types
// ============================================================================

export interface ThreadsQueryParams {
  userId?: string
  organizationId?: string
  threadType?: ThreadType
  isArchived?: boolean
  isPinned?: boolean
  isStarred?: boolean
  includeShared?: boolean
  search?: string
  limit?: number
  offset?: number
}

export interface MessagesQueryParams {
  threadId: string
  cursor?: string
  limit?: number
  before?: string
  after?: string
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  cursor?: string | null
  hasMore: boolean
  limit: number
  offset?: number
}

// ============================================================================
// Client Props Types
// ============================================================================

export interface AIOptimiseClientProps {
  user: {
    id: string
    email: string
    name?: string
    image?: string
    hasApiKeys: boolean
    subscription?: string
    statusEmoji?: string | null
    statusText?: string | null
    statusExpiresAt?: string | null
    isDoNotDisturb?: boolean
  }
  limits: {
    dailyLimit: number
    monthlyLimit: number
    dailyUsed: number
    monthlyUsed: number
  }
  initialThreadId?: string
}

// ============================================================================
// Online/Presence Types
// ============================================================================

export interface OnlineUser {
  odId?: string
  odName?: string
  odImage?: string
  userId: string
  userName: string
  userImage?: string
  status?: 'online' | 'typing' | 'idle'
  lastSeen?: string
}

export interface TypingUser {
  userId: string
  userName: string
  userImage?: string
}
