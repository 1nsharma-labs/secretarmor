# SecretArmor

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933.svg)](https://nodejs.org/)
[![CI](https://github.com/1nsharma-labs/secretarmor/actions/workflows/ci.yml/badge.svg)](https://github.com/1nsharma-labs/secretarmor/actions/workflows/ci.yml)
[![Fund](https://img.shields.io/badge/Sponsor-Polar.sh-7C3AED.svg)](https://polar.sh/1nsharma-labs)

> Zero-dependency, pre-commit & CI Secret Sprawl Firewall that catches leaked API keys, cloud credentials, and tokens locally before they ever reach `git push`.

## Architecture

```mermaid
flowchart LR
    G["git commit / CI Pipeline"] --> S["GitScanner (Staged Diff / Tree)"]
    S --> P["Pattern Engine (OpenAI, AWS, Stripe, GitHub, Keys)"]
    P -->|"0 Findings"| OK["Exit 0 (Clean Commit)"]
    P -->|"Secret Found"| BLK["Masked Report + Exit 1 (Blocked)"]
```

## Key Features

- **Zero Dependencies:** Pure Node.js ESM (`>=20`) — runs instantly in pre-commit hooks and CI without external binaries.
- **High-Precision Detectors:** Flags OpenAI, AWS (`AKIA`), Stripe live keys, GitHub tokens, and private key headers with masked console output.
- **Git Hook Installer:** Run `secretarmor install-hook` to wire `.git/hooks/pre-commit` in one command.
- **Staged-Diff & Full-Repo Modes:** Supports `scan --staged` for fast commits and full directory walks for CI audits.

## 30-Second Quickstart

```bash
git clone https://github.com/1nsharma-labs/secretarmor.git
cd secretarmor

# Scan the current repository
npm run scan

# Install automated git pre-commit hook
npm run install-hook
```

## Development

```bash
npm run build
npm run lint
npm test
```

## License

[MIT](./LICENSE) © 2026 [1nsharma-labs](https://github.com/1nsharma-labs)
