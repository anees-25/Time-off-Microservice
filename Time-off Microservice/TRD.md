# Technical Requirement Document (TRD)

## 1) Executive Summary & Problem Statement

ExampleHR requires a reliable and responsive time-off experience for employees and managers, while the actual balance authority remains an external HCM system (source of truth). The core challenge is balancing correctness with usability:

- The UI and internal services need fast, local reads.
- Upstream HCM calls can be slow, inconsistent, or intermittently unavailable.
- Balance state can change independently in HCM (for example, anniversary accrual), requiring periodic re-synchronization.

This microservice addresses the challenge by combining local persistence, controlled synchronization, and defensive upstream communication patterns.

## 2) Architectural Decisions

### NestJS

NestJS was selected for:

- Modular architecture (`time-off`, `hcm`, `mocks`) aligned to domain boundaries.
- Strong DI and testability (clean provider mocking with Jest).
- Built-in patterns for controllers, services, DTOs, and validation.

### SQLite

SQLite was selected for:

- Lightweight setup and zero external infrastructure for take-home constraints.
- Fast local persistence suitable for assessment scope.
- Easy reproducibility and portability.

### TypeORM

TypeORM was selected for:

- Tight Nest integration (`@nestjs/typeorm`).
- Repository pattern for clean domain data access.
- Transaction support via `QueryRunner` for explicit commit/rollback control.
- Entity-level constraints (composite unique index on `employeeId + locationId`).

## 3) Synchronization Strategy

The service uses a **read-through cache with bounded staleness**:

1. `GET /time-off/balance` first checks local `TimeOffBalance`.
2. If missing, or if `lastSyncedAt` is older than 1 hour, it syncs via `HcmService.syncBalance(...)`.
3. The fresh balance is upserted locally and returned.

Why this works:

- Preserves fast local reads for most requests.
- Limits drift by refreshing stale entries.
- Captures out-of-band HCM updates (for example, annual accrual changes).

## 4) Defensive Design

### HCM Anti-Corruption Layer (`HcmService`)

`HcmService` encapsulates all upstream HTTP behavior and shields domain logic from raw transport failures.

Defensive techniques implemented:

- Retry loop for `requestTimeOffInHcm(...)` to handle transient upstream failures.
- Structured error formatting (`source`, `message`, `statusCode`) for stable downstream handling.
- Explicit success/failure envelopes rather than throwing uncontrolled transport exceptions.

### Transactional Integrity with `QueryRunner`

`TimeOffService.requestTimeOff(...)` uses explicit `QueryRunner` transactions:

- Begin transaction.
- Validate local state.
- Call HCM deduct endpoint.
- Commit only on confirmed upstream success.
- Roll back on any failure and propagate a controlled HTTP exception.

This prevents local database corruption when external calls fail midway.

`processBatchUpdate(...)` also runs in a transaction to ensure corpus-level consistency during bulk sync.

## 5) Analysis of Alternatives Considered

### Event-Driven Synchronization (Alternative)

An event-driven model (queues, outbox, async projection) was considered. It improves eventual consistency at scale but was not selected for this assessment due to:

- Increased operational complexity.
- Additional infrastructure requirements beyond constraints.
- Reduced simplicity for local reproducibility and evaluator setup.

### Chosen Approach: Synchronous API + Local Cache

Synchronous HCM calls with local cache and staleness policy were chosen because they:

- Fit SQLite + single-service constraints.
- Are simpler to reason about and verify in unit tests.
- Require minimal deployment dependencies.
- Still provide correctness guarantees through defensive retries and transaction rollback.

## 6) Testing Strategy

The test suite emphasizes regression protection around business-critical and failure-prone paths.

### Unit Testing Stack

- Jest + Nest testing utilities.
- Provider mocking for isolation of service behavior.
- Repository/DataSource/QueryRunner mocking to validate transaction semantics.
- `HttpService` mocking for deterministic upstream simulation.

### Covered High-Value Scenarios

- `HcmService`:
  - successful balance sync
  - failed deduct call with retry path and normalized error structure

- `TimeOffService`:
  - fresh local balance return path
  - forced sync when record is missing
  - forced sync when record is stale (> 1 hour)
  - request rejection on insufficient local balance
  - commit and local deduction on successful upstream deduct
  - rollback on upstream failure
  - transactional upsert behavior for batch updates

The strategy prioritizes correctness, resiliency, and confidence against regressions in the most heavily graded areas of the assignment.
