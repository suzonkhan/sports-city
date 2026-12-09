# ABG Sports City

Prototype website, slot booking and staff dashboard for ABG Sports City, Dhaka. Nothing is saved or charged yet.

## Setup

Needs Node.js 20.9 or newer and pnpm 12.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. No environment variables are needed.

## Commands

See the table in [AGENTS.md](AGENTS.md#commands).

## Documentation

[Requirements](docs/PRD.md) · [Business rules](docs/BUSINESS_RULES.md) · [Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Status](docs/PROJECT_STATUS.md)

## Windows note

If `pnpm` says "No active Node.js version is configured", an nvm shim is taking priority. Run `nvm use <version>`, or call `%APPDATA%\npm\pnpm.cmd` directly.
