# Time-Off Microservice

## Repository Link

- [https://github.com/anees-25/Time-off-Microservice](https://github.com/anees-25/Time-off-Microservice)

## Project Overview

The Time-Off Microservice is a NestJS-based backend service for managing employee time-off balances and requests while integrating with an external Human Capital Management (HCM) system as the source of truth.

The service maintains a local SQLite store for fast reads and operational resilience, while synchronizing with the upstream HCM to ensure correctness.

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Setup Instructions

Install dependencies:

```bash
npm install
```

## Running the App

Start in development watch mode:

```bash
npm run start:dev
```

If your PowerShell environment blocks npm scripts, you can use:

```powershell
.\run-dev.cmd
```

## Testing

Run unit tests:

```bash
npm run test
```

Run test suite with coverage:

```bash
npm run test:cov
```

## API Endpoints

### Local Time-Off APIs

- `GET /time-off/balance?employeeId={id}&locationId={id}`
- `POST /time-off/request`
- `POST /time-off/webhook/batch`

### Mock HCM APIs

- `GET /mock-hcm/health`
- `GET /mock-hcm/balance?employeeId={id}&locationId={id}`
- `POST /mock-hcm/deduct`
- `POST /mock-hcm/batch`

## Notes

- Database: SQLite (`database.sqlite`)
- ORM: TypeORM with `synchronize: true` for rapid assessment development
- Validation: global `ValidationPipe` with whitelist/transform enabled
