# Flow Credit Tracker

Shared daily ledger for all agents. **Hard daily limit: `83` credits/day** (see [`FLOW_CREDIT_RULES.md`](./FLOW_CREDIT_RULES.md)).

> **Before calling any paid Flow tool:** check today's row below and verify `Used Today + Planned <= 83`.
> **Immediately after running a Flow job:** log it in the Usage Log and update the Daily Summary table.

---

## Daily Summary

| Date | Daily Cap | Used Today | Remaining Today | Notes |
|---|---:|---:|---:|---|
| 2026-12-15 | 83 | 0 | 83 | Tracker initialized |

---

## Usage Log

| Date | Time | Agent / Session | Project / Video | Model | Clips | Credits Used | Daily Running Total | Status / Notes |
|---|---|---|---|---|---:|---:|---:|---|
| 2026-12-15 | 18:30 | Antigravity | — | — | 0 | 0 | 0 | Ledger initialized |
