# Back2You — Campus Lost & Found

Back2You manages the full recovery process of lost items on campus: reporting, smart matching, ownership verification, school custody, secure release — until the item is returned.

## Core flow

**Student — lost something**
Report → Admin approves → System suggests matches → Possible match → Student claims → Admin verifies ownership → Approved → Pickup at the Lost & Found office → Item released (`RETURNED ✅`)

**Student — found something**
Report → Admin reviews → Physical item handed over to the office → Admin confirms receipt → Item listed as Available → System matches against lost reports → Owner claims → Admin verifies → Released

**Admin**
Dashboard → Manage posts (approve/reject/edit-with-audit-log/unclaimed) → Match center (confirm/dismiss suggested matches) → Manage claims (approve/reject/request more evidence) → Release desk (ID + claim + item verification checklist) → Track returned items + analytics (top categories, recovery rate)

## Data model guarantees

- Item statuses: `pending → approved → available → matched → claim-submitted → claim-approved → returned` (+ `rejected`, `unclaimed`, `archived`)
- Every item has a reference number: `BTY-YYYY-NNNNN`
- Every report keeps an activity history (submitted / approved / edited / matched / claimed / released)
- Found items keep a **private identifying-details** field that is never shown publicly — it is only used by admins to verify claimants
- Claims capture a proof type (serial number, unique marks, contents, receipt, etc.)
- Admins must pass an ID / claim / item verification checklist before releasing an item; the release is recorded (released by, received by, timestamp)
- Students can flag suspicious listings

## Storage

> **Prototype:** all data persists in the browser via `localStorage` (per-device) — good for demos and defense.
>
> **Future production version:** centralized secure database with authentication, access control, backups, and proper data protection so all students share one school database.

## Scripts

```bash
npm run dev      # start dev server
npm run build    # production build
npm run lint     # oxlint
```
