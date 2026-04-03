# Member Payment Tracker

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Member management: add, view, remove members (name, contact optional)
- Monthly payment recording: record a payment for a member with a custom amount and month/year
- Payment history per member
- End-of-month summary: total collected for a given month, list of who paid and how much, who has not paid
- Dashboard view with current month stats

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Member CRUD, payment recording (memberId, amount, month, year, note), queries for payments by month, total collected by month
2. Frontend: 
   - Members page: list members, add/remove
   - Payments page: record payment for a member, select month
   - Summary page: pick a month, see total collected, paid list, unpaid list
   - Dashboard: current month overview
