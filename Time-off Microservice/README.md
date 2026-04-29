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

## Run Manual

Use this section 

### 1) Extract and open project

1. Extract the submitted `.zip` file.
2. Open terminal in the extracted folder (`Time-off Microservice`).

### 2) Install dependencies

```bash
npm install
```

If PowerShell blocks npm scripts on your machine, use:

```powershell
.\setup.cmd
```

### 3) Run the service

```bash
npm run start:dev
```

If PowerShell blocks npm scripts:

```powershell
.\run-dev.cmd
```

Expected startup result:

- Nest app starts on port `3000`
- Logs show mapped routes and "Nest application successfully started"

### 4) Quick API verification

Health check:

```bash
curl http://localhost:3000/mock-hcm/health
```

Expected response:

```json
{"status":"ok","system":"mock-hcm"}
```

Get balance:

```bash
curl "http://localhost:3000/time-off/balance?employeeId=E001&locationId=LHR"
```

Request time off:

```bash
curl -X POST http://localhost:3000/time-off/request -H "Content-Type: application/json" -d "{\"employeeId\":\"E001\",\"locationId\":\"LHR\",\"days\":1}"
```

Batch sync webhook:

```bash
curl -X POST http://localhost:3000/time-off/webhook/batch -H "Content-Type: application/json" -d "{\"balances\":[{\"employeeId\":\"E001\",\"locationId\":\"LHR\",\"balance\":12}]}"
```

### 5) Run tests

Unit tests:

```bash
npm run test
```

Coverage:

```bash
npm run test:cov
```

### 6) Build verification

```bash
npm run build
```

### 7) Troubleshooting

- `EADDRINUSE: 3000 already in use`
  - Stop the process using port `3000`, then rerun `npm run start:dev`.
- PowerShell script policy blocks `npm`
  - Use `.\setup.cmd` and `.\run-dev.cmd`.
- Missing dependencies
  - Re-run `npm install`.
