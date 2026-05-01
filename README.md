# NullClaw Console

Lightweight frontend console for NullClaw.

This repository will host the React / Next.js console that connects to NullClaw through a BFF and AG-UI event stream. NullClaw remains the runtime source of truth for providers, model routing, skills, tools, memory, sandboxing, and audit behavior.

## Planned Stack

- Next.js and React
- assistant-ui
- AG-UI runtime
- BFF endpoints for protocol mapping and admin APIs

## Boundaries

- Browsers connect only to the BFF, not directly to NullClaw Gateway.
- Provider API keys, NullClaw bearer tokens, and pairing tokens must stay server-side.
- Chat run events flow through AG-UI.
- Provider, model route, skill, tool policy, runtime, and audit management use separate admin APIs.

