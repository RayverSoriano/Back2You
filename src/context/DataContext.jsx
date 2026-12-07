import { createContext, useContext, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useAuth } from './AuthContext'
import {
  seedItems,
  seedClaims,
  seedFlags,
  seedNotifications,
  seedUsers,
  seedListingReports,
  seedProblemReports,
} from '../data/seedData'
import { uid, notifyBrowser, refId, scoreMatch } from '../utils/helpers'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const { users, session, updateUser, resetUsers, logout } = useAuth()
  const [items, setItems] = useLocalStorage('Back2You_items', seedItems)
  const [claims, setClaims] = useLocalStorage('Back2You_claims', seedClaims)
  const [flags, setFlags] = useLocalStorage('Back2You_flags', seedFlags)
  const [notifications, setNotifications] = useLocalStorage(
    'Back2You_notifications',
    seedNotifications,
  )
  const [listingReports, setListingReports] = useLocalStorage(
    'Back2You_listingReports',
    seedListingReports,
  )
  const [problemReports, setProblemReports] = useLocalStorage(
    'Back2You_problemReports',
    seedProblemReports,
  )
  const [campus, setCampus] = useLocalStorage('Back2You_campus', {
    name: 'Northbridge University',
    term: 'Fall 2026',
    banner: '',
  })

  function updateCampus(patch) {
    setCampus((prev) => {
      const name = String(patch.name ?? prev.name ?? '').trim()
      const term = String(patch.term ?? prev.term ?? '').trim()
      return {
        ...prev,
        ...patch,
        name: name || 'Northbridge University',
        term,
      }
    })
  }

  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users])
  const admins = useMemo(() => users.filter((u) => u.role === 'admin'), [users])

  function pushNotifications(userIds, { title, body, type = 'info', itemId = null }) {
    if (!userIds.length) return
    const now = new Date().toISOString()
    setNotifications((prev) => [
      ...userIds.map((userId) => ({
        id: uid('n'),
        userId,
        title,
        body,
        type,
        itemId,
        read: false,
        createdAt: now,
      })),
      ...prev,
    ])
  }

  function notifsFor(userId) {
    return notifications.filter((n) => n.userId === userId)
  }

  function unreadCount(userId) {
    return notifications.filter((n) => n.userId === userId && !n.read).length
  }

  function markAllRead(userId) {
    setNotifications((prev) =>
      prev.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
    )
  }

  function markRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  // ---------------------------------------------------------------- history
  function appendHistory(itemId, text, by = 'system') {
    const at = new Date().toISOString()
    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, history: [...(it.history || []), { at, text, by }] } : it,
      ),
    )
  }

  // ---------------------------------------------------------------- items
  function addItem(item) {
    const seq =
      items.reduce((max, it) => {
        const m = /BTY-\d{4}-(\d+)/.exec(it.ref || '')
        return m ? Math.max(max, Number(m[1])) : max
      }, 100) + 1
    const created = {
      ...item,
      id: uid('item'),
      ref: item.ref || refId(seq),
      createdAt: new Date().toISOString(),
      foundReportedAt: item.type === 'found' ? new Date().toISOString() : null,
      itemReceived: item.type === 'lost' ? undefined : false,
      history: [
        {
          at: new Date().toISOString(),
          text: `${item.type === 'found' ? 'Found' : 'Lost'} report submitted`,
          by: 'student',
        },
      ],
    }
    setItems((prev) => [created, ...prev])
    pushNotifications(admins.map((a) => a.id), {
      title: `New ${item.type} report`,
      body: `${item.name} (${item.category}) reported at ${item.location}. Review it.`,
      type: item.type,
      itemId: created.id,
    })
    if (item.type === 'lost') {
      pushNotifications(students.map((s) => s.id), {
        title: 'New lost report',
        body: `${item.name} lost at ${item.location}. Tap to view.`,
        type: 'lost',
        itemId: created.id,
      })
      notifyBrowser('New lost report', `${item.name} at ${item.location}`)
    }
    return created
  }

  /** Admin: approve a lost report (or found report before custody confirmation). */
  function approveItem(id) {
    const item = items.find((i) => i.id === id)
    if (!item) return
    // Found items stay pending until the physical item is handed over.
    updateItem(id, { status: 'approved' })
    appendHistory(id, item.type === 'lost' ? 'Lost report approved by admin' : 'Found report approved — awaiting physical handover', 'admin')
    pushNotifications([item.reportedBy], {
      title: 'Report approved',
      body:
        item.type === 'found'
          ? `Your found report for “${item.name}” was approved. Please bring the item to the Lost & Found office.`
          : `Your lost report for “${item.name}” was approved and is now visible.`,
      type: 'item',
      itemId: id,
    })
  }

  /** Admin: confirm the physical found item was received, then publish it. */
  function confirmItemReceived(id) {
    const item = items.find((i) => i.id === id)
    if (!item || item.type !== 'found') return
    updateItem(id, { status: 'available', itemReceived: true })
    appendHistory(id, 'Physical item received by admin — published as Available', 'admin')
    pushNotifications(students.map((s) => s.id), {
      title: 'New found item',
      body: `${item.name} was found at ${item.location}. Tap to view.`,
      type: 'found',
      itemId: id,
    })
    pushNotifications([item.reportedBy], {
      title: 'Item received',
      body: `We received “${item.name}” and published it as available.`,
      type: 'item',
      itemId: id,
    })
    notifyBrowser('New found item', `${item.name} at ${item.location}`)
  }

  function rejectItem(id, _adminId, reason) {
    updateItem(id, { status: 'rejected' })
    appendHistory(id, `Report rejected${reason ? `: ${reason}` : ''}`, 'admin')
    const item = items.find((i) => i.id === id)
    if (item) {
      pushNotifications([item.reportedBy], {
        title: 'Report rejected',
        body: reason ? `Your report for “${item.name}” was rejected: ${reason}` : `Your report for “${item.name}” was rejected.`,
        type: 'item',
        itemId: id,
      })
    }
  }

  function markUnclaimed(id, disposition) {
    updateItem(id, { status: 'unclaimed', disposition: disposition || 'Pending school policy decision' })
    appendHistory(id, `Marked unclaimed (${disposition || 'school policy review'})`, 'admin')
    const item = items.find((i) => i.id === id)
    if (item) {
      pushNotifications([item.reportedBy], {
        title: 'Item marked unclaimed',
        body: `“${item.name}” is now marked unclaimed and will be handled per school policy.`,
        type: 'item',
        itemId: id,
      })
    }
  }

  function updateItem(id, patch, opts = {}) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
    if (opts.history) appendHistory(id, opts.history, opts.by || 'admin')
  }

  /** Admin edits a report — always logged with before/after values. */
  function editItem(id, patch, adminName) {
    const before = items.find((i) => i.id === id)
    if (!before) return
    const changes = Object.keys(patch)
      .filter((k) => String(before[k] ?? '') !== String(patch[k] ?? ''))
      .map((k) => `${k}: “${before[k] ?? ''}” → “${patch[k] ?? ''}”`)
      .join('; ')
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
    if (changes) {
      const at = new Date().toISOString()
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, history: [...(it.history || []), { at, text: `Admin edited — ${changes}`, by: adminName || 'admin' }] }
            : it,
        ),
      )
    }
  }

  function deleteItem(id) {
    setItems((prev) => prev.filter((it) => it.id !== id))
    setClaims((prev) => prev.filter((c) => c.itemId !== id))
  }

  // ---------------------------------------------------------------- claims
  function addClaim({ itemId, proof, proofType, message }) {
    const claim = {
      id: uid('claim'),
      itemId,
      claimantId: session?.id,
      proof,
      proofType: proofType || 'Unique description',
      message,
      status: 'pending',
      processedBy: null,
      claimedAt: new Date().toISOString(),
      processedAt: null,
      releasedAt: null,
      notes: '',
    }
    setClaims((prev) => [claim, ...prev])
    updateItem(itemId, { status: 'claim-submitted' })
    appendHistory(itemId, 'Claim submitted', 'student')
    pushNotifications(admins.map((a) => a.id), {
      title: 'New claim request',
      body: `A student claimed an item (${proofType || 'proof submitted'}). Review it now.`,
      type: 'claim',
      itemId,
    })
    return claim
  }

  function hasPendingClaim(itemId, excludeClaimId) {
    return claims.some(
      (c) =>
        c.itemId === itemId &&
        c.status === 'pending' &&
        c.id !== excludeClaimId,
    )
  }

  function approveClaim(id, adminId, notes) {
    const claim = claims.find((c) => c.id === id)
    if (!claim) return
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'approved',
              processedBy: adminId,
              processedAt: new Date().toISOString(),
              notes: notes || c.notes || '',
            }
          : c,
      ),
    )
    updateItem(claim.itemId, { status: 'claim-approved' })
    appendHistory(claim.itemId, 'Claim approved — ready for pickup', 'admin')
    markMatchedLostClaimed(claim.itemId)
    pushNotifications([claim.claimantId], {
      title: 'Claim approved',
      body: 'Your claim was approved. Pick the item up at the Lost & Found office — bring your student ID and claim number.',
      type: 'claim',
      itemId: claim.itemId,
    })
  }

  function markMatchedLostClaimed(foundItemId) {
    const found = items.find((i) => i.id === foundItemId)
    if (found?.matchedWith) {
      const lost = items.find((i) => i.id === found.matchedWith && i.type === 'lost')
      if (lost) {
        updateItem(lost.id, { status: 'claim-approved' })
        appendHistory(lost.id, 'Matched found item claim approved', 'system')
      }
    }
  }

  function rejectClaim(id, adminId, notes) {
    const claim = claims.find((c) => c.id === id)
    if (!claim) return
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'rejected',
              processedBy: adminId,
              processedAt: new Date().toISOString(),
              notes: notes || c.notes || '',
            }
          : c,
      ),
    )
    const item = items.find((i) => i.id === claim.itemId)
    if (item && item.type === 'found') {
      const back = item.matchedWith ? 'matched' : item.itemReceived ? 'available' : 'pending'
      updateItem(claim.itemId, { status: back })
      appendHistory(claim.itemId, 'Claim rejected — item available again', 'admin')
    }
    pushNotifications([claim.claimantId], {
      title: 'Claim rejected',
      body: notes ? `Your claim was rejected: ${notes}` : 'Your claim was rejected. Review the reason at the admin office.',
      type: 'claim',
      itemId: claim.itemId,
    })
  }

  function requestEvidence(id, adminId, note) {
    const claim = claims.find((c) => c.id === id)
    if (!claim) return
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: 'needs-evidence', notes: note || c.notes || '', processedBy: adminId }
          : c,
      ),
    )
    pushNotifications([claim.claimantId], {
      title: 'More evidence requested',
      body: note || 'The admin needs more proof of ownership. Please resubmit your claim.',
      type: 'claim',
      itemId: claim.itemId,
    })
  }

  function resubmitEvidence(id, proof, message, proofType) {
    const claim = claims.find((c) => c.id === id)
    if (!claim) return
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'pending',
              proof: proof || c.proof,
              message: message ?? c.message,
              proofType: proofType || c.proofType,
              notes: '',
            }
          : c,
      ),
    )
    pushNotifications(admins.map((a) => a.id), {
      title: 'Claim evidence updated',
      body: 'A student resubmitted evidence for a claim.',
      type: 'claim',
      itemId: claim.itemId,
    })
  }

  function releaseClaim(id, adminId, meta = {}) {
    const claim = claims.find((c) => c.id === id)
    if (!claim) return
    const releasedAt = new Date().toISOString()
    setClaims((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'returned',
              releasedAt,
              processedBy: adminId,
              receivedBy: meta.receivedBy || null,
              releaseChecks: meta.checks || null,
            }
          : c,
      ),
    )
    updateItem(claim.itemId, { status: 'returned', returnedAt: releasedAt })
    appendHistory(
      claim.itemId,
      `Item released at the desk${meta.receivedBy ? ` — received by ${meta.receivedBy}` : ''}`,
      'admin',
    )
    // Both linked reports close together: the lost report is returned too.
    const found = items.find((i) => i.id === claim.itemId)
    if (found?.matchedWith) {
      const lost = items.find((i) => i.id === found.matchedWith && i.type === 'lost')
      if (lost) {
        updateItem(lost.id, { status: 'returned', returnedAt: releasedAt })
        appendHistory(lost.id, 'Matched found item was returned — report closed', 'admin')
      }
    }
    pushNotifications([claim.claimantId], {
      title: 'Item released',
      body: 'The item has been officially returned to you. Keep it safe!',
      type: 'claim',
      itemId: claim.itemId,
    })
  }

  function cancelPendingClaim(id) {
    const claim = claims.find((c) => c.id === id)
    setClaims((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'cancelled' } : c)))
    if (claim) {
      const item = items.find((i) => i.id === claim.itemId)
      if (item && ['claim-submitted'].includes(item.status)) {
        updateItem(item.id, { status: item.matchedWith ? 'matched' : item.itemReceived === false ? 'pending' : 'available' })
        appendHistory(item.id, 'Claim cancelled by student', 'student')
      }
    }
  }

  // ---------------------------------------------------------------- flags
  function addFlag({ userId, reason, notes }) {
    const flag = {
      id: uid('flag'),
      userId,
      reason,
      notes: notes || '',
      createdBy: session?.id ?? 99,
      createdAt: new Date().toISOString(),
    }
    setFlags((prev) => [flag, ...prev])
    updateUser(userId, { isFlagged: true })
  }

  function removeFlag(flagId) {
    const flag = flags.find((f) => f.id === flagId)
    setFlags((prev) => prev.filter((f) => f.id !== flagId))
    if (flag && !flags.some((f) => f.userId === flag.userId && f.id !== flagId)) {
      updateUser(flag.userId, { isFlagged: false })
    }
  }

  function isFlagged(userId) {
    return flags.some((f) => f.userId === userId)
  }

  // ------------------------------------------------- listing reports
  function addListingReport({ itemId, reason, notes }) {
    const report = {
      id: uid('lrep'),
      itemId,
      reason,
      notes: notes || '',
      reportedBy: session?.id,
      createdAt: new Date().toISOString(),
      status: 'open',
    }
    setListingReports((prev) => [report, ...prev])
    pushNotifications(admins.map((a) => a.id), {
      title: 'Suspicious listing reported',
      body: `A student flagged a listing as “${reason}”.`,
      type: 'flag',
      itemId,
    })
    return report
  }

  function resolveListingReport(id) {
    setListingReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)))
  }

  // -------------------------------------------------------- support reports
  function addProblemReport({ category, message, page }) {
    const reporter = users.find((u) => u.id === session?.id)
    const text = String(message || '').trim()
    if (!reporter) return { ok: false, error: 'Sign in to report a problem.' }
    if (!text) return { ok: false, error: 'Please describe the problem.' }

    const now = new Date().toISOString()
    const report = {
      id: uid('pr'),
      userId: reporter.id,
      name: reporter.name,
      email: reporter.email,
      studentId: reporter.studentId || '',
      category: category || 'Other',
      message: text,
      page: page || '',
      status: 'open',
      note: '',
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      resolvedBy: null,
    }
    setProblemReports((prev) => [report, ...prev])
    return { ok: true, report }
  }

  function updateProblemReport(id, patch, adminId) {
    const report = problemReports.find((r) => r.id === id)
    if (!report) return
    const { status, note } = patch
    const now = new Date().toISOString()

    setProblemReports((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              ...(status ? { status } : {}),
              ...(note !== undefined ? { note } : {}),
              updatedAt: now,
              resolvedAt: status === 'resolved' ? now : status ? null : r.resolvedAt,
              resolvedBy: status === 'resolved' ? adminId ?? null : status ? null : r.resolvedBy,
            }
          : r,
      ),
    )

    if (status && status !== report.status) {
      const labels = { open: 'open again', 'in-progress': 'in progress', resolved: 'resolved' }
      pushNotifications([report.userId], {
        title: 'Problem report updated',
        body: `Your ${report.category.toLowerCase()} report is now ${labels[status] || status}.${note ? ` Admin note: ${note}` : ''}`,
        type: status === 'resolved' ? 'success' : 'info',
      })
    }
  }

  // ---------------------------------------------------------------- match
  function matchItems(lostId, foundId) {
    const lost = items.find((i) => i.id === lostId)
    const found = items.find((i) => i.id === foundId)
    updateItem(lostId, { matchedWith: foundId, status: 'matched' })
    updateItem(foundId, { matchedWith: lostId, status: 'matched' })
    appendHistory(lostId, `Matched with found report ${found?.ref || foundId}`, 'admin')
    appendHistory(foundId, `Matched with lost report ${lost?.ref || lostId}`, 'admin')
    const targets = [lost?.reportedBy, found?.reportedBy].filter(Boolean)
    pushNotifications(targets, {
      title: 'Possible match confirmed',
      body: 'A lost and found report were linked. Watch for updates on your item.',
      type: 'match',
      itemId: foundId,
    })
  }

  function unlinkItem(id) {
    const item = items.find((i) => i.id === id)
    if (!item) return
    const otherId = item.matchedWith
    updateItem(id, { matchedWith: null, status: item.itemReceived === false ? 'pending' : item.type === 'found' ? 'available' : 'approved' })
    appendHistory(id, 'Match unlinked', 'admin')
    if (otherId) {
      const other = items.find((i) => i.id === otherId)
      updateItem(otherId, { matchedWith: null, status: other && other.type === 'found' && other.itemReceived ? 'available' : 'approved' })
      appendHistory(otherId, 'Match unlinked', 'admin')
    }
  }

  function dismissMatch(lostId, foundId) {
    updateItem(lostId, { [`dismissed_${foundId}`]: true })
    updateItem(foundId, { [`dismissed_${lostId}`]: true })
  }

  /** System-suggested lost↔found pairs ranked by score. */
  function suggestMatches() {
    const losts = items.filter(
      (i) => i.type === 'lost' && !i.matchedWith && !['returned', 'unclaimed', 'archived', 'rejected'].includes(i.status),
    )
    const founds = items.filter(
      (i) => i.type === 'found' && !i.matchedWith && ['available', 'approved', 'pending'].includes(i.status) && i.itemReceived !== false,
    )
    const pairs = []
    for (const lost of losts) {
      for (const found of founds) {
        if (lost[`dismissed_${found.id}`] || found[`dismissed_${lost.id}`]) continue
        const score = scoreMatch(lost, found)
        if (score >= 50) pairs.push({ lost, found, score })
      }
    }
    return pairs.sort((a, b) => b.score - a.score)
  }

  // ---------------------------------------------------------------- reset
  function resetDemo() {
    setItems(seedItems())
    setClaims(seedClaims())
    setFlags(seedFlags())
    setNotifications(seedNotifications())
    setListingReports(seedListingReports())
  }

  function resetAll() {
    const fresh = seedUsers()
    const session = JSON.parse(localStorage.getItem('Back2You_session') || 'null')
    if (!session || !fresh.some((u) => u.id === session.id)) {
      logout()
    }
    resetUsers(fresh)
    setItems(seedItems())
    setClaims(seedClaims())
    setFlags(seedFlags())
    setNotifications(seedNotifications())
    setListingReports(seedListingReports())
  }

  const value = {
    items,
    claims,
    flags,
    users,
    notifs: notifications,
    listingReports,
    problemReports,
    campus,
    updateCampus,
    addProblemReport,
    updateProblemReport,
    addItem,
    approveItem,
    confirmItemReceived,
    rejectItem,
    markUnclaimed,
    editItem,
    updateItem,
    deleteItem,
    addClaim,
    approveClaim,
    rejectClaim,
    requestEvidence,
    resubmitEvidence,
    releaseClaim,
    hasPendingClaim,
    cancelPendingClaim,
    addFlag,
    removeFlag,
    isFlagged,
    matchItems,
    unlinkItem,
    dismissMatch,
    suggestMatches,
    addListingReport,
    resolveListingReport,
    pushNotifications,
    notifsFor,
    unreadCount,
    markAllRead,
    markRead,
    resetDemo,
    resetAll,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
