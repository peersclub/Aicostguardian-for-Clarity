# AIOptimise Chat UX Improvement Plan
**Industry Best Practices Implementation**

## Executive Summary
This document outlines a comprehensive plan to enhance the AIOptimise chat interface UX to match industry-leading standards from ChatGPT, Claude.ai, and Gemini. The focus is on optimizing the typing, sending, and loading sequence of events for a seamless, professional user experience.

---

## Current State Analysis

### ✅ What's Working Well
1. **Streaming responses** - Real-time content delivery via SSE
2. **Message status tracking** - `sending`, `streaming`, `complete`, `error`
3. **Optimistic UI updates** - User messages appear instantly
4. **Thinking steps visualization** - Claude-like experience
5. **Cost and token tracking** - Transparent usage metrics

### ❌ Current Pain Points

#### 1. **Input Field Behavior**
- ❌ Input not cleared until after API call starts
- ❌ No visual feedback during validation
- ❌ Send button doesn't disable immediately on click
- ❌ No "regenerate" state handling

#### 2. **Loading States**
- ❌ Generic loading indicator (just `isLoading` boolean)
- ❌ No granular states (validating → sending → waiting → streaming)
- ❌ Thinking steps shown before connection established
- ❌ No skeleton loaders for structured responses

#### 3. **Message Appearance**
- ❌ Assistant message added to UI after fetch starts (can flash)
- ❌ No smooth entrance animations
- ❌ Status changes lack visual transitions
- ❌ No "dots typing" animation before streaming starts

#### 4. **Error Handling**
- ❌ Errors shown via toast, not inline
- ❌ Failed messages don't persist in chat
- ❌ No retry button for failed messages
- ❌ Network errors not distinguished from API errors

#### 5. **Scroll Behavior**
- ❌ No auto-scroll anchoring during streaming
- ❌ Manual scroll interrupts auto-scroll (good) but no visual indicator
- ❌ No smooth scroll when jumping to new messages

#### 6. **Stop/Cancel Functionality**
- ❌ No stop button during streaming
- ❌ No way to cancel pending request
- ❌ AbortController not implemented

---

## Industry Best Practices Analysis

### 🤖 ChatGPT Pattern
```
1. User types → Input remains focused
2. User hits Enter/Send → Input INSTANTLY cleared & disabled
3. User message appears immediately (optimistic)
4. "ChatGPT is typing..." appears with animated dots
5. First token arrives → dots disappear, content streams
6. During streaming → Stop button visible
7. Complete → Stop button becomes regenerate
8. Auto-scroll follows content (unless user scrolled up)
```

### 🔮 Claude.ai Pattern
```
1. User types → Character count shown, smart suggestions
2. Send clicked → Input cleared, button disabled
3. User message slides in smoothly
4. "Thinking..." step indicators appear
5. Steps progress: Analyzing → Processing → Generating
6. Stream starts → Thinking collapses, content appears
7. Streaming → Smooth character-by-character reveal
8. Complete → Thinking steps summary available
```

### ✨ Gemini Pattern
```
1. User types → Real-time prompt analysis
2. Send → Immediate visual feedback (button morph)
3. Message sent → Sparkle animation
4. Loading → Shimmer skeleton of expected response
5. Stream → Progressive reveal with syntax highlighting
6. Complete → Fade-in of metadata (tokens, time)
```

---

## Detailed Improvement Plan

## Phase 1: Enhanced Loading States (Priority: HIGH)

### 1.1 Granular State Machine
Replace simple boolean flags with a proper state machine:

```typescript
type MessageSendingState =
  | { status: 'idle' }
  | { status: 'validating'; progress: number }
  | { status: 'sending'; messageId: string }
  | { status: 'connecting'; messageId: string; elapsed: number }
  | { status: 'streaming'; messageId: string; tokenCount: number }
  | { status: 'completing'; messageId: string }
  | { status: 'complete'; messageId: string; metadata: MessageMetadata }
  | { status: 'error'; messageId: string; error: ErrorInfo; retryable: boolean }
  | { status: 'cancelled'; messageId: string }
```

### 1.2 Implementation Steps
1. Create `useMessageSender` hook with state machine
2. Add transition functions with validation
3. Emit state change events for UI updates
4. Add telemetry for state transitions

**Files to Modify:**
- `hooks/useMessageSender.ts` (NEW)
- `client-enhanced.tsx` (integrate hook)

---

## Phase 2: Optimized Input Experience (Priority: HIGH)

### 2.1 Instant Input Clearing
**Current:**
```typescript
handleSendMessage(text, mode)
setInput('') // After function starts
```

**Improved:**
```typescript
const handleSubmit = () => {
  const messageText = input.trim()
  if (!messageText) return

  // INSTANT clear - feels responsive
  setInput('')
  setInputDisabled(true)

  // Then process
  handleSendMessage(messageText, selectedMode)
}
```

### 2.2 Smart Send Button States
```typescript
type SendButtonState =
  | 'idle'        // Ready to send (blue)
  | 'disabled'    // Empty input (gray)
  | 'sending'     // Spinner (gray)
  | 'streaming'   // Morphs to Stop (red)
  | 'regenerate'  // Last message failed/complete (purple)
```

Visual transitions:
- Idle → Sending: Button shrinks 95%, spinner appears
- Sending → Streaming: Morph to Stop icon with pulse
- Streaming → Complete: Fade to regenerate icon

### 2.3 Textarea Enhancements
```typescript
// Features to add:
- Auto-resize (up to 5 lines max)
- Shift+Enter for newline, Enter to send
- Character count (visible at 80% limit)
- Paste handling (strip formatting option)
- Draft auto-save every 2s
- Suggested prompts when empty
- Keyboard shortcuts indicator
```

**Files to Modify:**
- `components/chat/SmartTextarea.tsx` (NEW)
- `client-enhanced.tsx` (replace basic textarea)

---

## Phase 3: Advanced Loading Indicators (Priority: HIGH)

### 3.1 Pre-Stream Loading Animation
Show BEFORE first token arrives:

```typescript
const TypingIndicator = () => (
  <div className="flex items-center gap-2 text-gray-400">
    <div className="flex gap-1">
      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
            style={{ animationDelay: '0ms' }} />
      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
            style={{ animationDelay: '150ms' }} />
      <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
            style={{ animationDelay: '300ms' }} />
    </div>
    <span className="text-sm">AI is thinking...</span>
  </div>
)
```

### 3.2 Thinking Steps Progress Bar
```typescript
// Replace static thinking steps with animated progress
<ThinkingProgress
  steps={['Analyzing', 'Processing', 'Generating']}
  currentStep={1}
  progress={65} // 0-100
  timeElapsed={1200} // ms
/>
```

### 3.3 Skeleton Loaders for Structured Content
Predict response structure and show skeleton:

```typescript
// For code responses
<CodeBlockSkeleton language="python" lines={8} />

// For lists
<ListSkeleton items={5} />

// For tables
<TableSkeleton rows={4} cols={3} />
```

**Files to Modify:**
- `components/chat/LoadingIndicators.tsx` (NEW)
- `components/chat/SkeletonLoaders.tsx` (NEW)
- `client-enhanced.tsx` (integrate)

---

## Phase 4: Streaming Enhancements (Priority: MEDIUM)

### 4.1 Stop Generation Button
```typescript
const StreamControls = ({ onStop, tokenCount, timeElapsed }) => (
  <div className="flex items-center gap-4 py-2">
    <Button
      variant="destructive"
      size="sm"
      onClick={onStop}
      className="animate-pulse"
    >
      <StopCircle className="w-4 h-4 mr-2" />
      Stop generating
    </Button>
    <div className="text-xs text-gray-500">
      {tokenCount} tokens • {timeElapsed}s
    </div>
  </div>
)
```

Implementation:
```typescript
const abortController = new AbortController()

// Pass signal to fetch
fetch('/api/chat', {
  signal: abortController.signal,
  // ...
})

// On stop click
const handleStop = () => {
  abortController.abort()
  setMessageState({ status: 'cancelled', messageId })
  toast.info('Generation stopped')
}
```

### 4.2 Progressive Syntax Highlighting
Don't wait for complete code block:

```typescript
// Detect code block markers in stream
if (content.includes('```')) {
  const partial = extractPartialCodeBlock(content)
  if (partial) {
    // Highlight what we have so far
    <SyntaxHighlighter
      code={partial.code}
      language={partial.lang}
      partial={true} // Special styling for incomplete
    />
  }
}
```

### 4.3 Smart Scroll Behavior
```typescript
const useSmartScroll = (isStreaming: boolean) => {
  const [userScrolled, setUserScrolled] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isStreaming || userScrolled) return

    // Smooth scroll to bottom as content arrives
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth'
    })
  }, [messages, isStreaming, userScrolled])

  const handleScroll = (e: ScrollEvent) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50
    setUserScrolled(!isAtBottom)
  }

  return { scrollRef, handleScroll }
}
```

**Files to Modify:**
- `hooks/useSmartScroll.ts` (NEW)
- `components/chat/StreamControls.tsx` (NEW)
- `client-enhanced.tsx` (integrate)

---

## Phase 5: Error Handling & Retry (Priority: MEDIUM)

### 5.1 Inline Error Messages
Don't just toast - show in chat:

```typescript
const ErrorMessage = ({ error, onRetry, onDismiss }) => (
  <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
    <div className="flex-1">
      <p className="font-medium text-red-900">
        {error.title}
      </p>
      <p className="text-sm text-red-700 mt-1">
        {error.message}
      </p>
      {error.retryable && (
        <Button
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="mt-3"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Try again
        </Button>
      )}
    </div>
    <button onClick={onDismiss} className="text-red-400 hover:text-red-600">
      <X className="w-4 h-4" />
    </button>
  </div>
)
```

### 5.2 Error Type Classification
```typescript
const classifyError = (error: Error): ErrorInfo => {
  // Network errors
  if (error.name === 'NetworkError' || !navigator.onLine) {
    return {
      type: 'network',
      title: 'Connection lost',
      message: 'Check your internet connection and try again.',
      retryable: true,
      retryDelay: 3000
    }
  }

  // Rate limits
  if (error.message.includes('rate limit')) {
    return {
      type: 'rate_limit',
      title: 'Too many requests',
      message: 'Please wait a moment before trying again.',
      retryable: true,
      retryDelay: 30000 // 30s
    }
  }

  // API key issues
  if (error.message.includes('API key')) {
    return {
      type: 'auth',
      title: 'API key issue',
      message: 'Please check your API key configuration.',
      retryable: false,
      action: { label: 'Fix API key', href: '/settings/api-keys' }
    }
  }

  // Generic
  return {
    type: 'unknown',
    title: 'Something went wrong',
    message: error.message,
    retryable: true,
    retryDelay: 5000
  }
}
```

### 5.3 Automatic Retry with Backoff
```typescript
const useAutoRetry = (maxRetries = 3) => {
  const [retryCount, setRetryCount] = useState(0)

  const retry = async (fn: () => Promise<void>, error: ErrorInfo) => {
    if (!error.retryable || retryCount >= maxRetries) {
      return false
    }

    // Exponential backoff
    const delay = error.retryDelay * Math.pow(2, retryCount)

    toast.info(`Retrying in ${delay/1000}s... (${retryCount + 1}/${maxRetries})`)

    await new Promise(resolve => setTimeout(resolve, delay))
    setRetryCount(prev => prev + 1)

    try {
      await fn()
      setRetryCount(0) // Reset on success
      return true
    } catch (e) {
      return false
    }
  }

  return { retry, retryCount }
}
```

**Files to Modify:**
- `components/chat/ErrorMessage.tsx` (NEW)
- `hooks/useAutoRetry.ts` (NEW)
- `lib/errors.ts` (NEW - error classification)
- `client-enhanced.tsx` (integrate)

---

## Phase 6: Visual Polish (Priority: LOW)

### 6.1 Message Entrance Animations
```typescript
const messageVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.2 }
  }
}

<AnimatePresence mode="popLayout">
  {messages.map(message => (
    <motion.div
      key={message.id}
      variants={messageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      layout // Smooth reordering
    >
      <MessageBubble message={message} />
    </motion.div>
  ))}
</AnimatePresence>
```

### 6.2 Typing Indicator Placement
```typescript
// Show typing indicator BETWEEN user message and assistant response
<div className="space-y-4">
  <UserMessage>{lastUserMessage}</UserMessage>

  {isWaitingForResponse && (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <TypingIndicator />
    </motion.div>
  )}

  {isStreaming && (
    <AssistantMessage>{streamingContent}</AssistantMessage>
  )}
</div>
```

### 6.3 Token-by-Token Streaming Effect
Simulate realistic typing speed:

```typescript
const useStreamingEffect = (content: string, speed = 30) => {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    if (content.length === displayed.length) return

    const nextChunk = content.slice(displayed.length, displayed.length + speed)

    const timeout = setTimeout(() => {
      setDisplayed(prev => prev + nextChunk)
    }, 16) // ~60fps

    return () => clearTimeout(timeout)
  }, [content, displayed, speed])

  return displayed
}
```

### 6.4 Send Button Morph Animation
```typescript
const SendButtonMorph = ({ state }) => {
  return (
    <AnimatePresence mode="wait">
      {state === 'idle' && (
        <motion.div key="send" {...morphAnimation}>
          <Send className="w-5 h-5" />
        </motion.div>
      )}
      {state === 'sending' && (
        <motion.div key="spinner" {...morphAnimation}>
          <Loader2 className="w-5 h-5 animate-spin" />
        </motion.div>
      )}
      {state === 'streaming' && (
        <motion.div key="stop" {...morphAnimation}>
          <StopCircle className="w-5 h-5 text-red-500" />
        </motion.div>
      )}
      {state === 'regenerate' && (
        <motion.div key="regenerate" {...morphAnimation}>
          <RefreshCw className="w-5 h-5 text-purple-500" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
```

**Files to Modify:**
- `components/chat/MessageAnimations.tsx` (NEW)
- `components/chat/SendButton.tsx` (NEW)
- `hooks/useStreamingEffect.ts` (NEW)
- `client-enhanced.tsx` (integrate)

---

## Phase 7: Performance Optimizations (Priority: LOW)

### 7.1 Virtual Scrolling for Long Threads
For threads with 100+ messages:

```typescript
import { useVirtualizer } from '@tanstack/react-virtual'

const MessageList = ({ messages }) => {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100, // Estimate message height
    overscan: 5
  })

  return (
    <div ref={parentRef} className="h-full overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative'
        }}
      >
        {virtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualRow.start}px)`
            }}
          >
            <Message message={messages[virtualRow.index]} />
          </div>
        ))}
      </div>
    </div>
  )
}
```

### 7.2 Debounced State Updates During Streaming
Prevent UI jank from too-frequent updates:

```typescript
const useDebouncedStream = (content: string, delay = 16) => {
  const [debouncedContent, setDebouncedContent] = useState(content)
  const timeoutRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setDebouncedContent(content)
    }, delay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [content, delay])

  return debouncedContent
}
```

### 7.3 Optimistic Updates with Rollback
```typescript
const useOptimisticMessage = () => {
  const [optimisticMessages, setOptimistic] = useState<Message[]>([])

  const addOptimistic = (message: Message) => {
    const tempId = `temp-${Date.now()}`
    const optimisticMsg = { ...message, id: tempId, optimistic: true }

    setOptimistic(prev => [...prev, optimisticMsg])

    return {
      tempId,
      replace: (realMessage: Message) => {
        setOptimistic(prev =>
          prev.map(m => m.id === tempId ? realMessage : m)
        )
      },
      rollback: () => {
        setOptimistic(prev => prev.filter(m => m.id !== tempId))
        toast.error('Message failed to send')
      }
    }
  }

  return { optimisticMessages, addOptimistic }
}
```

**Files to Modify:**
- `hooks/useVirtualScroll.ts` (NEW)
- `hooks/useDebouncedStream.ts` (NEW)
- `hooks/useOptimisticMessage.ts` (NEW)
- `client-enhanced.tsx` (integrate)

---

## Implementation Priority Matrix

| Feature | Impact | Effort | Priority | Timeline |
|---------|--------|--------|----------|----------|
| Instant input clearing | HIGH | LOW | 🔴 P0 | Week 1 |
| Granular loading states | HIGH | MEDIUM | 🔴 P0 | Week 1 |
| Typing indicator | HIGH | LOW | 🔴 P0 | Week 1 |
| Send button states | HIGH | LOW | 🔴 P0 | Week 1 |
| Stop generation | HIGH | MEDIUM | 🟡 P1 | Week 2 |
| Inline error messages | MEDIUM | MEDIUM | 🟡 P1 | Week 2 |
| Auto-retry logic | MEDIUM | MEDIUM | 🟡 P1 | Week 2 |
| Smart scroll behavior | MEDIUM | LOW | 🟡 P1 | Week 2 |
| Message animations | LOW | MEDIUM | 🟢 P2 | Week 3 |
| Skeleton loaders | LOW | HIGH | 🟢 P2 | Week 3 |
| Virtual scrolling | LOW | HIGH | 🟢 P2 | Week 4 |
| Streaming effects | LOW | MEDIUM | 🟢 P2 | Week 4 |

---

## Testing Strategy

### 7.1 User Testing Scenarios
```
Scenario 1: Quick Message Burst
- Send 5 messages rapidly
- Verify no input lag
- Check message ordering
- Confirm no lost messages

Scenario 2: Slow Network Simulation
- Throttle network to 3G
- Send message
- Verify loading states show correctly
- Check timeout handling

Scenario 3: Streaming Interruption
- Start long response generation
- Click stop halfway through
- Verify clean cancellation
- Check message status

Scenario 4: Error Recovery
- Trigger API error (invalid key)
- Verify inline error shows
- Click retry
- Verify successful resend

Scenario 5: Long Thread Navigation
- Load thread with 200+ messages
- Scroll to various positions
- Send new message
- Verify scroll behavior
```

### 7.2 Performance Metrics
Monitor these KPIs:

```typescript
const UXMetrics = {
  inputClearLatency: '< 50ms',  // Time from click to input cleared
  messageAppearLatency: '< 100ms', // Time from send to message visible
  firstTokenLatency: '< 2s',    // Time to first streaming token
  scrollFPS: '> 30fps',         // Scroll smoothness during streaming
  memoryUsage: '< 150MB',       // Memory for 1000 messages
  errorRecoveryRate: '> 95%',   // Successful auto-retries
}
```

### 7.3 Automated E2E Tests
```typescript
// Playwright test example
test('sends message with optimal UX', async ({ page }) => {
  await page.goto('/aioptimise')

  const input = page.locator('[data-testid="message-input"]')
  const sendBtn = page.locator('[data-testid="send-button"]')

  // Type message
  await input.fill('Hello AI')

  // Click send
  const sendPromise = page.waitForResponse('/api/aioptimise/chat')
  await sendBtn.click()

  // Verify instant clear
  await expect(input).toHaveValue('', { timeout: 100 })

  // Verify user message appears
  await expect(page.locator('[data-role="user"]').last())
    .toContainText('Hello AI', { timeout: 200 })

  // Verify typing indicator
  await expect(page.locator('[data-testid="typing-indicator"]'))
    .toBeVisible({ timeout: 500 })

  // Wait for response
  await sendPromise

  // Verify assistant message streams
  const assistantMsg = page.locator('[data-role="assistant"]').last()
  await expect(assistantMsg).toBeVisible({ timeout: 3000 })

  // Verify typing indicator removed
  await expect(page.locator('[data-testid="typing-indicator"]'))
    .not.toBeVisible()
})
```

---

## Success Criteria

### Quantitative Goals
- ✅ Input clear latency < 50ms (currently ~200ms)
- ✅ Message appear latency < 100ms (currently ~300ms)
- ✅ Error recovery rate > 95% (currently ~60%)
- ✅ User scroll interruption detection = 100% (currently 0%)
- ✅ Stop generation success rate = 100% (currently N/A)

### Qualitative Goals
- ✅ Users describe the chat as "snappy" and "responsive"
- ✅ Loading states provide clear feedback at every step
- ✅ Errors are recoverable without manual intervention
- ✅ Interface feels as polished as ChatGPT/Claude
- ✅ No UI jank or layout shifts during streaming

---

## Technical Dependencies

### New Libraries to Add
```json
{
  "dependencies": {
    "@tanstack/react-virtual": "^3.0.0",  // Virtual scrolling
    "framer-motion": "^10.16.0",           // Already installed ✅
    "react-markdown": "^9.0.0",            // Already installed ✅
    "use-debounce": "^10.0.0"             // Debounced updates
  }
}
```

### Browser APIs to Leverage
- `AbortController` - Cancel streaming requests
- `IntersectionObserver` - Detect scroll position
- `requestAnimationFrame` - Smooth animations
- `navigator.onLine` - Network status detection
- `Performance API` - Measure UX metrics

---

## Migration Strategy

### Incremental Rollout Plan
```
Week 1 (P0 Features):
- Branch: feature/ux-phase-1
- Create new hooks (useMessageSender, useSmartScroll)
- Update handleSendMessage with instant clear
- Add typing indicator component
- Deploy to staging

Week 2 (P1 Features):
- Branch: feature/ux-phase-2
- Implement stop generation
- Add inline error handling
- Integrate auto-retry logic
- Beta release to 10% users

Week 3 (P2 Features):
- Branch: feature/ux-phase-3
- Add message animations
- Implement skeleton loaders
- Performance testing
- Roll out to 50% users

Week 4 (Polish & Optimize):
- Branch: feature/ux-phase-4
- Virtual scrolling for long threads
- Final performance optimizations
- Full production rollout
```

### Feature Flags
```typescript
const UX_FEATURES = {
  instantInputClear: true,      // Week 1
  typingIndicator: true,         // Week 1
  stopGeneration: false,         // Week 2
  inlineErrors: false,          // Week 2
  messageAnimations: false,     // Week 3
  virtualScrolling: false,      // Week 4
}
```

---

## Documentation Updates Required

### For Developers
- Update `DEVELOPMENT_GUIDE.md` with new hooks
- Document state machine transitions
- Add examples for each loading state
- Create migration guide from old patterns

### For Users
- Update help docs with new features
- Add GIFs showing stop generation
- Document keyboard shortcuts
- Create troubleshooting guide for errors

---

## Conclusion

This improvement plan transforms the AIOptimise chat into a best-in-class conversational interface that rivals industry leaders. By focusing on instant feedback, clear loading states, and graceful error handling, we create a delightful user experience that encourages engagement and builds trust.

**Next Steps:**
1. Review and approve this plan
2. Create GitHub issues for each phase
3. Set up feature flag infrastructure
4. Begin Week 1 implementation
5. Schedule user testing sessions

---

**Document Version:** 1.0
**Last Updated:** 2025-01-18
**Owner:** UX Engineering Team
**Reviewers:** Product, Engineering, Design
