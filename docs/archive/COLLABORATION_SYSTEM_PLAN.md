# Thread Collaboration System - Comprehensive Use Case Analysis & Plan

**Created:** 2025-11-19
**Status:** Architecture Planning
**Priority:** Critical

---

## Executive Summary

This document provides a comprehensive analysis of ALL collaboration use cases, edge cases, race conditions, and potential issues in the AIOptimise thread collaboration system. It identifies current implementation gaps and proposes solutions for a robust, production-ready collaboration feature.

---

## Table of Contents

1. [Current Implementation Analysis](#1-current-implementation-analysis)
2. [Core Collaboration Use Cases](#2-core-collaboration-use-cases)
3. [Edge Cases & Race Conditions](#3-edge-cases--race-conditions)
4. [Critical Gaps Identified](#4-critical-gaps-identified)
5. [Real-Time Features](#5-real-time-features)
6. [Security & Permissions](#6-security--permissions)
7. [Notification Flow](#7-notification-flow)
8. [Recommended Solutions](#8-recommended-solutions)
9. [Implementation Priority](#9-implementation-priority)

---

## 1. Current Implementation Analysis

### ✅ What's Working

**Database Schema:**
- ✅ `ThreadCollaborator` model with proper relations
- ✅ `acceptedAt` timestamp for invitation tracking
- ✅ Role-based permissions (VIEWER, EDITOR, ADMIN)
- ✅ Unique constraint on `threadId_userId` (prevents duplicates)
- ✅ Cascade delete on thread deletion

**API Endpoints:**
- ✅ `POST /api/aioptimise/threads/[id]/collaborators` - Add collaborator
- ✅ `DELETE /api/aioptimise/threads/[id]/collaborators` - Remove collaborator
- ✅ `PUT /api/aioptimise/threads/[id]/collaborators` - Update role
- ✅ `POST /api/.../collaborators/[id]/accept` - Accept invitation
- ✅ `POST /api/.../collaborators/[id]/reject` - Reject invitation
- ✅ Duplicate prevention via unique constraint

**UI Components:**
- ✅ `ThreadManagementDialog` - 5-tab unified interface
- ✅ `CollaborationPresence` - Real-time presence component
- ✅ Pending invitations display
- ✅ Role badges and indicators

---

## 2. Core Collaboration Use Cases

### 2.1 Invitation Flow

#### UC-1: Owner Invites Organization Member
**Steps:**
1. Owner opens Thread Management Dialog → Invite tab
2. Searches for organization member
3. Selects role (VIEWER/EDITOR/ADMIN)
4. Clicks "Invite"

**Expected Behavior:**
- ✅ Creates `ThreadCollaborator` record with `acceptedAt: null`
- ✅ Creates notification for invited user
- ✅ Shows in "Pending Invitations" section
- ✅ Prevents duplicate invitations (409 error)

**Current Status:** ✅ WORKING

---

#### UC-2: Owner Invites External User (Email)
**Steps:**
1. Owner enters email address not in organization
2. Selects role
3. Clicks "Send Invitation"

**Expected Behavior:**
- ⚠️ Checks if user exists in system
- ⚠️ If exists: Same as UC-1
- ❌ If doesn't exist: Should send email invitation
- ❌ Should create pending user record
- ❌ Should allow signup via invitation link

**Current Status:** ⚠️ PARTIAL - Only works for existing users
**Gap:** No email invitation system for non-users

---

#### UC-3: User Accepts Invitation
**Steps:**
1. User receives notification
2. Clicks "Accept" in notification or thread management
3. System sets `acceptedAt` timestamp

**Expected Behavior:**
- ✅ Sets `acceptedAt` to current timestamp
- ✅ Marks notification as read
- ✅ Thread appears in user's thread list
- ✅ User gains access based on role
- ⚠️ Should redirect to thread automatically
- ❌ Idempotent (accepting twice should work gracefully)

**Current Status:** ✅ MOSTLY WORKING
**Gap:** Already accepted check returns 409 error (should return success)

---

#### UC-4: User Rejects/Declines Invitation
**Steps:**
1. User receives notification
2. Clicks "Reject" in notification
3. System deletes collaboration record

**Expected Behavior:**
- ✅ Deletes `ThreadCollaborator` record
- ✅ Marks notification as read
- ❌ Already rejected check missing
- ❌ Should notify inviter of rejection

**Current Status:** ✅ WORKING
**Gap:** No notification to inviter about rejection

---

### 2.2 Access Management

#### UC-5: Owner Cancels Pending Invitation
**Steps:**
1. Owner opens Thread Management → Pending Invitations
2. Clicks "Cancel" on pending invitation
3. System deletes collaboration record

**Expected Behavior:**
- ✅ Deletes `ThreadCollaborator` record (acceptedAt = null)
- ❌ Invalidates notification
- ❌ Shows "Invitation canceled" if user tries to accept
- ❌ Removes from pending list in real-time

**Current Status:** ❌ NOT IMPLEMENTED
**Critical Gap:** Users can still accept canceled invitations!

---

#### UC-6: Owner Removes Active Collaborator
**Steps:**
1. Owner opens Thread Management → Members tab
2. Clicks "Remove" on active collaborator
3. Confirms action

**Expected Behavior:**
- ✅ Deletes `ThreadCollaborator` record
- ❌ Thread disappears from collaborator's thread list immediately
- ❌ If collaborator is viewing thread, show access revoked message
- ❌ Notify removed user
- ❌ Clear any active presence indicators

**Current Status:** ⚠️ PARTIAL
**Gaps:**
- No real-time removal notification
- User can continue using thread until page refresh
- Draft messages lost

---

#### UC-7: Change Collaborator Role
**Steps:**
1. Owner/Admin changes role from VIEWER → EDITOR
2. System updates permissions

**Expected Behavior:**
- ✅ Updates role in database
- ❌ Permissions update in real-time (no page refresh)
- ❌ Notify affected user of role change
- ❌ Update UI to reflect new permissions

**Current Status:** ⚠️ PARTIAL
**Gap:** No real-time permission updates

---

### 2.3 Adding Same Person Scenarios

#### UC-8: Invite Same Person Twice (Before Acceptance)
**Steps:**
1. Owner invites user@example.com (invitation pending)
2. Owner tries to invite user@example.com again

**Expected Behavior:**
- ✅ Returns 409 Conflict error
- ✅ Shows "User already has a pending invitation"
- ⚠️ Should offer option to resend invitation email
- ⚠️ Should show pending invitation details

**Current Status:** ✅ WORKING (duplicate prevented)
**Enhancement:** Add "Resend Invitation" option

---

#### UC-9: Invite Same Person Twice (After Acceptance)
**Steps:**
1. Owner invites user@example.com
2. User accepts
3. Owner tries to invite user@example.com again

**Expected Behavior:**
- ✅ Returns 409 Conflict error
- ✅ Shows "User is already a collaborator"
- ✅ Suggests updating their role instead

**Current Status:** ✅ WORKING

---

#### UC-10: Re-invite After Rejection
**Steps:**
1. Owner invites user@example.com
2. User rejects invitation
3. Owner tries to invite user@example.com again

**Expected Behavior:**
- ✅ Should allow re-invitation (no existing record)
- ✅ Creates new `ThreadCollaborator` record
- ⚠️ Should show rejection history to owner
- ⚠️ User should see "You previously rejected this invitation"

**Current Status:** ✅ WORKING
**Enhancement:** Add rejection history tracking

---

#### UC-11: Re-add After Removal
**Steps:**
1. Owner removes collaborator
2. Owner tries to add same person again

**Expected Behavior:**
- ✅ Should allow re-addition (no existing record)
- ⚠️ Should show previous collaboration history
- ⚠️ Should warn: "User was previously removed on [date]"

**Current Status:** ✅ WORKING
**Enhancement:** Add collaboration history

---

## 3. Edge Cases & Race Conditions

### 3.1 Timing Issues

#### EDGE-1: User Opens Canceled Invitation
**Scenario:**
1. Owner sends invitation
2. User receives email/notification
3. Owner cancels invitation
4. User clicks "Accept" link

**Current Behavior:** ❌ BROKEN
- Accept endpoint returns 404 "Collaboration invitation not found"
- User sees confusing error message

**Expected Behavior:**
- Show user-friendly message: "This invitation has been canceled"
- Redirect to home or show invitation expired page

**Solution Priority:** 🔴 HIGH

---

#### EDGE-2: Simultaneous Accept/Reject
**Scenario:**
1. User opens invitation in two browser tabs
2. Accepts in Tab 1
3. Rejects in Tab 2 (before tab refreshes)

**Current Behavior:** ❌ BROKEN
- Tab 1: Sets acceptedAt
- Tab 2: Tries to delete record → Fails because acceptedAt is set
- Returns 409 "Cannot reject an already accepted invitation"

**Expected Behavior:**
- Both operations should be idempotent
- Tab 2 should return success with message "Already accepted"
- Or prevent duplicate actions via optimistic locking

**Solution Priority:** 🟡 MEDIUM

---

#### EDGE-3: Owner Removes While User Is Accepting
**Scenario:**
1. User clicks "Accept" (request in flight)
2. Owner simultaneously removes invitation
3. Both requests hit server nearly simultaneously

**Current Behavior:** ⚠️ RACE CONDITION
- Depends on which request arrives first
- Could result in inconsistent state

**Expected Behavior:**
- Use database transactions with proper locking
- Whichever completes first wins
- Other operation should handle gracefully

**Solution Priority:** 🟡 MEDIUM

---

#### EDGE-4: User Active When Access Revoked
**Scenario:**
1. User is actively viewing/editing thread
2. Owner removes user's access
3. User tries to send message

**Current Behavior:** ❌ BROKEN
- User can continue using thread until page refresh
- Message send might succeed or fail depending on permissions check timing

**Expected Behavior:**
- WebSocket/real-time notification of access revocation
- Show modal: "Your access to this thread has been removed"
- Save draft locally
- Gracefully close thread
- Redirect to thread list

**Solution Priority:** 🔴 HIGH

---

#### EDGE-5: Role Change While User Is Editing
**Scenario:**
1. User (EDITOR) is typing a message
2. Owner changes role to VIEWER (read-only)
3. User tries to send message

**Current Behavior:** ❌ NOT HANDLED
- User might still send message (stale permissions)
- Or get confusing 403 error

**Expected Behavior:**
- Real-time role update notification
- If downgrading to VIEWER: Show "You are now a viewer. Your draft has been saved."
- Disable send button
- Convert message input to read-only

**Solution Priority:** 🟡 MEDIUM

---

### 3.2 Multi-Device Scenarios

#### EDGE-6: Accept Invitation on Multiple Devices
**Scenario:**
1. User logged in on Desktop and Mobile
2. Accepts invitation on Desktop
3. Notification still shows on Mobile
4. User clicks "Accept" on Mobile

**Current Behavior:** ⚠️ SUBOPTIMAL
- Mobile returns 409 "Invitation already accepted"

**Expected Behavior:**
- Mobile shows "Already accepted" with success icon
- Notification clears on both devices
- Thread appears in list on both devices

**Solution Priority:** 🟢 LOW (works, just UX improvement)

---

#### EDGE-7: Active Session During Role Change
**Scenario:**
1. User viewing thread on Desktop (EDITOR role)
2. Role changed to VIEWER on Desktop
3. User still has Mobile app open (stale role cached)

**Expected Behavior:**
- Real-time sync via WebSocket/polling
- Mobile receives role update
- Permissions reflected immediately

**Solution Priority:** 🟡 MEDIUM

---

### 3.3 Thread Deletion Scenarios

#### EDGE-8: Owner Deletes Thread While Collaborators Active
**Scenario:**
1. Multiple collaborators actively using thread
2. Owner deletes thread
3. Collaborators mid-conversation

**Current Behavior:** ⚠️ PARTIAL
- Cascade delete removes all ThreadCollaborator records (✅ Good)
- Active users see errors on next action

**Expected Behavior:**
- Real-time notification to all active users
- Show modal: "This thread has been deleted by the owner"
- Save drafts locally
- Graceful redirect to thread list

**Solution Priority:** 🔴 HIGH

---

#### EDGE-9: Thread Archived While Collaborators Active
**Scenario:**
1. Owner archives thread
2. Collaborators still have it open

**Expected Behavior:**
- Real-time notification
- Show banner: "This thread has been archived"
- Read-only mode for all users
- Option to unarchive (for owner/admins)

**Solution Priority:** 🟡 MEDIUM

---

### 3.4 Permission Conflicts

#### EDGE-10: Two Admins Making Conflicting Changes
**Scenario:**
1. Admin A changes User X role to EDITOR
2. Simultaneously, Admin B removes User X
3. Both submit at same time

**Current Behavior:** ⚠️ RACE CONDITION
- Whichever arrives first wins
- Other operation might fail or succeed depending on timing

**Expected Behavior:**
- Last write wins (with proper transaction handling)
- Deletion should take precedence over role change
- Activity log shows both actions with timestamps

**Solution Priority:** 🟡 MEDIUM

---

#### EDGE-11: Owner Transfers Ownership (Future Feature)
**Scenario:**
1. Owner transfers ownership to Admin
2. Former owner becomes Admin
3. New owner has full control

**Current Status:** ❌ NOT IMPLEMENTED
**Future Enhancement**

---

## 4. Critical Gaps Identified

### 🔴 Critical (Must Fix Before Production)

1. **No Invitation Cancellation Endpoint**
   - Users can accept canceled invitations
   - No way to invalidate pending invitations
   - **File:** Need `DELETE /api/aioptimise/threads/[id]/invite/[inviteId]`

2. **No Real-Time Access Revocation**
   - Users keep access until page refresh
   - Can send messages after removal
   - **Solution:** WebSocket notifications + permission re-check on every action

3. **No Thread Deletion Notification**
   - Active users see errors instead of graceful message
   - **Solution:** Broadcast deletion event via WebSocket

4. **Accept Already Accepted Returns Error**
   - Should be idempotent (return success)
   - **File:** `app/api/aioptimise/threads/[id]/collaborators/[id]/accept/route.ts:48-52`

5. **No External User Email Invitations**
   - Can only invite existing users
   - **Solution:** Email service integration + signup flow

---

### 🟡 Important (Should Fix Soon)

6. **No Real-Time Role Updates**
   - Permission changes require page refresh
   - **Solution:** WebSocket role_changed event

7. **No Invitation Expiry**
   - Old invitations never expire
   - **Solution:** Add `expiresAt` field, cron job to cleanup

8. **No Rejection Notifications**
   - Owner doesn't know invitation was rejected
   - **Solution:** Create notification on rejection

9. **No Collaboration History**
   - Can't see previous removals/re-additions
   - **Solution:** Activity log table

10. **Missing Online Status in Thread Management**
    - Can't see who's online while managing collaborators
    - **Solution:** Integrate `CollaborationPresence` into dialog

---

### 🟢 Nice to Have (Future Enhancements)

11. **No Typing Indicators**
    - Can't see who's actively typing
    - **Solution:** WebSocket typing events

12. **No Draft Preservation on Access Revocation**
    - User loses draft if removed mid-typing
    - **Solution:** Save to localStorage before closing

13. **No Bulk Operations**
    - Can't invite/remove multiple users at once
    - **Solution:** Batch API endpoints

14. **No Invitation Templates**
    - Can't save common role configurations
    - **Solution:** Invitation presets

---

## 5. Real-Time Features

### Current Implementation

**Presence Component:** ✅ EXISTS (`CollaborationPresence.tsx`)
- Shows online/offline status
- Typing indicators
- Last seen timestamps
- Cursor positions
- Color-coded avatars

**WebSocket:** ⚠️ STUBBED (`useSecureWebSocket.ts`)
- Basic connection logic exists
- Not fully integrated with presence
- Missing critical events

---

### Missing Real-Time Events

**Need to Implement:**

```typescript
// Access Control Events
'access_revoked' - User removed from thread
'role_changed' - User role updated
'thread_deleted' - Thread deleted by owner
'thread_archived' - Thread archived

// Collaboration Events
'invitation_sent' - New collaborator invited
'invitation_accepted' - User accepted invitation
'invitation_rejected' - User rejected invitation
'invitation_canceled' - Owner canceled invitation

// Presence Events (partially implemented)
'user_joined' - User opened thread
'user_left' - User closed thread
'user_typing' - User is typing
'user_idle' - User went idle

// Content Events
'message_sent' - New message in thread
'message_edited' - Message edited
'message_deleted' - Message deleted
```

---

### Integration Points

**Thread Management Dialog Should Show:**
- ✅ List of collaborators
- ❌ Real-time online status (green dots)
- ❌ "Currently viewing" indicator
- ❌ "Typing..." indicator
- ❌ Last activity timestamp

**File:** `app/aioptimise/components/thread-management-dialog.tsx`
**Lines:** 440-550 (Members tab)
**Enhancement:** Integrate `CollaborationPresence` component

---

## 6. Security & Permissions

### Current Permission Checks

**✅ Properly Secured:**
- ✅ Only owner/admin can add collaborators
- ✅ Only owner/admin can remove collaborators
- ✅ Only owner/admin can change roles
- ✅ Users can only accept their own invitations
- ✅ Unique constraint prevents duplicate invitations

**⚠️ Needs Improvement:**
- ⚠️ No rate limiting on invitations (spam risk)
- ⚠️ No limit on pending invitations per thread
- ⚠️ Permission checks not re-validated on message send
- ⚠️ No audit log for sensitive actions

---

### Recommended Security Enhancements

1. **Rate Limiting**
   ```typescript
   // Max 10 invitations per hour per user
   // Max 50 total collaborators per thread
   // Max 20 pending invitations per thread
   ```

2. **Permission Re-validation**
   ```typescript
   // On every message send/edit/delete:
   const hasAccess = await checkThreadAccess(userId, threadId)
   if (!hasAccess) throw new Error('Access revoked')
   ```

3. **Audit Logging**
   ```typescript
   // Log all sensitive actions:
   - Collaborator added/removed
   - Role changes
   - Invitation cancellations
   - Access revocations
   ```

4. **Invitation Token Security**
   ```typescript
   // Current: Uses collaboratorId (predictable)
   // Recommended: Use cryptographically secure token
   inviteToken: crypto.randomBytes(32).toString('hex')
   ```

---

## 7. Notification Flow

### Current Notification Types

**Implemented:**
- ✅ `COLLABORATION_INVITE` - New invitation received
- ✅ Notification cleared on accept/reject

**Missing:**
- ❌ `INVITATION_ACCEPTED` - Notify owner when user accepts
- ❌ `INVITATION_REJECTED` - Notify owner when user rejects
- ❌ `INVITATION_CANCELED` - Notify user when owner cancels
- ❌ `ACCESS_REVOKED` - Notify user when removed
- ❌ `ROLE_CHANGED` - Notify user when role changes
- ❌ `THREAD_DELETED` - Notify collaborators when thread deleted

---

### Notification Delivery Channels

**Current Support:**
```typescript
channels: {
  inApp: { enabled: true },   // ✅ Working
  email: { enabled: true }     // ❌ Not implemented
}
```

**Gaps:**
- No email sending service configured
- No email templates
- No unsubscribe mechanism

---

## 8. Recommended Solutions

### Solution 1: Invitation Cancellation API

**File:** `app/api/aioptimise/threads/[id]/invite/[inviteId]/cancel/route.ts` (NEW)

```typescript
export async function DELETE(req, { params }) {
  // 1. Verify user is owner/admin
  // 2. Find pending invitation (acceptedAt = null)
  // 3. Delete ThreadCollaborator record
  // 4. Invalidate notification
  // 5. Create cancellation notification for invitee
  // 6. Return success
}
```

**Priority:** 🔴 CRITICAL

---

### Solution 2: Real-Time Access Revocation

**Implementation:**
1. Add WebSocket event handler in client
2. On `access_revoked` event:
   - Show modal notification
   - Save draft to localStorage
   - Mark thread as read-only
   - Redirect to thread list after 3 seconds

**Files to Modify:**
- `app/aioptimise/client-enhanced.tsx` - Add event listener
- `app/aioptimise/hooks/useSecureWebSocket.ts` - Add event type
- `app/api/aioptimise/threads/[id]/collaborators/route.ts` - Emit event on DELETE

**Priority:** 🔴 CRITICAL

---

### Solution 3: Idempotent Accept/Reject

**File:** `app/api/.../[collaboratorId]/accept/route.ts`

**Change:**
```typescript
// BEFORE (Lines 48-53):
if (collaborator.acceptedAt) {
  return NextResponse.json(
    { error: 'Invitation already accepted' },
    { status: 409 }
  );
}

// AFTER:
if (collaborator.acceptedAt) {
  return NextResponse.json({
    success: true,
    message: 'You are already a collaborator on this thread',
    threadId: params.id,
    role: collaborator.role,
    alreadyAccepted: true
  });
}
```

**Priority:** 🔴 CRITICAL

---

### Solution 4: Online Status in Thread Management

**File:** `app/aioptimise/components/thread-management-dialog.tsx`

**Lines 440-550** (Members tab)

**Enhancement:**
```typescript
import { CollaborationPresence } from './collaboration-presence'

// In Members tab, replace static avatar list with:
<CollaborationPresence
  threadId={thread.id}
  currentUserId={currentUser.id}
  collaborators={enrichedCollaborators} // Add online status
  isConnected={wsConnected}
  showDetails={true}
  maxVisible={10}
/>
```

**Priority:** 🟡 MEDIUM

---

### Solution 5: Email Invitation Flow

**New Components Needed:**
1. Email service integration (SendGrid/Resend)
2. Invitation email template
3. Signup page with invitation token
4. Pending user record (UserInvitation table)

**Database Schema:**
```prisma
model UserInvitation {
  id        String   @id @default(cuid())
  email     String
  token     String   @unique
  threadId  String
  role      CollaboratorRole
  invitedBy String
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@index([email])
  @@index([token])
}
```

**Priority:** 🟡 MEDIUM (after fixing critical issues)

---

## 9. Implementation Priority

### Phase 1: Critical Fixes (Week 1)
- [ ] Invitation cancellation API endpoint
- [ ] Idempotent accept/reject operations
- [ ] Real-time access revocation (WebSocket)
- [ ] Thread deletion notifications
- [ ] Permission re-validation on message actions

### Phase 2: Important Features (Week 2-3)
- [ ] Real-time role change notifications
- [ ] Online status in Thread Management Dialog
- [ ] Invitation expiry (7 days default)
- [ ] Rejection notifications to owner
- [ ] Rate limiting on invitations

### Phase 3: Enhancements (Week 4+)
- [ ] Email invitations for external users
- [ ] Collaboration activity log
- [ ] Typing indicators integration
- [ ] Draft preservation on access loss
- [ ] Bulk operations (multi-invite/remove)
- [ ] Invitation history tracking

---

## 10. Testing Scenarios

### Test Suite Required

**Invitation Tests:**
- [ ] Test: Invite same user twice (should fail with 409)
- [ ] Test: Cancel invitation, user tries to accept (should fail gracefully)
- [ ] Test: Accept already accepted invitation (should return success)
- [ ] Test: Reject already rejected invitation (should return success)
- [ ] Test: Invite after rejection (should work)
- [ ] Test: Re-add after removal (should work)

**Real-Time Tests:**
- [ ] Test: Remove user while they're viewing thread (should see notification)
- [ ] Test: Change role while user is editing (should update permissions)
- [ ] Test: Delete thread while users active (should notify all)
- [ ] Test: Two devices accept same invitation (both should show success)

**Race Condition Tests:**
- [ ] Test: Simultaneous accept + owner cancel
- [ ] Test: Simultaneous reject + owner cancel
- [ ] Test: Simultaneous role change + removal
- [ ] Test: Two admins conflicting changes

**Permission Tests:**
- [ ] Test: Removed user tries to send message (should fail)
- [ ] Test: VIEWER tries to edit (should fail)
- [ ] Test: Non-admin tries to invite (should fail)
- [ ] Test: User accepts invitation for different user (should fail)

---

## 11. Metrics & Monitoring

### Track These Metrics:

**Invitation Health:**
- Invitation acceptance rate
- Average time to accept
- Rejection rate
- Cancellation rate
- Expired invitation count

**Collaboration Activity:**
- Active collaborations per thread (avg/max)
- Collaborator retention rate
- Thread access revocations per day
- Role change frequency

**Error Rates:**
- 409 conflicts (duplicate invitations)
- 403 forbidden (permission errors)
- 404 not found (canceled invitations)
- Race condition occurrences

---

## Appendices

### A. API Endpoint Summary

| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/api/aioptimise/threads/[id]/collaborators` | Add collaborator | ✅ Working |
| DELETE | `/api/aioptimise/threads/[id]/collaborators?collaboratorId=X` | Remove collaborator | ✅ Working |
| PUT | `/api/aioptimise/threads/[id]/collaborators` | Update role | ✅ Working |
| POST | `/api/.../collaborators/[id]/accept` | Accept invitation | ⚠️ Not idempotent |
| POST | `/api/.../collaborators/[id]/reject` | Reject invitation | ⚠️ Not idempotent |
| DELETE | `/api/.../invite/[id]/cancel` | Cancel invitation | ❌ Missing |
| GET | `/api/.../threads/[id]/invite` | Get pending invitations | ✅ Working |

---

### B. Database Schema Reference

```prisma
model ThreadCollaborator {
  id                String    @id @default(cuid())
  threadId          String
  userId            String
  role              CollaboratorRole @default(VIEWER)
  invitedBy         String
  invitedAt         DateTime  @default(now())
  acceptedAt        DateTime?  // null = pending
  lastViewedAt      DateTime?
  permissions       Json?

  thread            AIThread  @relation(...)
  user              User      @relation(...)
  inviter           User      @relation("InvitedCollaborators", ...)

  @@unique([threadId, userId])  // Prevents duplicates
  @@index([threadId])
  @@index([userId])
}

enum CollaboratorRole {
  VIEWER   // Read-only
  EDITOR   // Can send messages
  ADMIN    // Can manage collaborators
}
```

---

### C. WebSocket Event Schema

```typescript
interface WebSocketEvent {
  type: 'access_revoked' | 'role_changed' | 'thread_deleted' | ...
  payload: {
    threadId: string
    userId: string
    timestamp: string
    metadata?: Record<string, any>
  }
}

// Example events:
{
  type: 'access_revoked',
  payload: {
    threadId: 'abc123',
    userId: 'user789',
    timestamp: '2025-11-19T12:00:00Z',
    metadata: {
      removedBy: 'owner123',
      reason: 'User request'
    }
  }
}
```

---

## Conclusion

This collaboration system has a solid foundation but requires critical fixes before production deployment. The highest priorities are:

1. **Prevent users from accepting canceled invitations**
2. **Implement real-time access revocation**
3. **Make accept/reject operations idempotent**
4. **Add thread deletion notifications**

With these fixes, the system will handle 95% of edge cases gracefully. Phase 2 and 3 enhancements will improve UX and enable advanced features like email invitations and activity tracking.

---

**Next Steps:**
1. Review this document with team
2. Prioritize critical fixes (Phase 1)
3. Implement WebSocket event system
4. Add comprehensive test coverage
5. Deploy to staging for integration testing

---

*Document maintained by: Claude Code*
*Last updated: 2025-11-19*
