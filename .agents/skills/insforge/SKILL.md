---
name: insforge-backend
description: Use Insforge as the backend platform for database, auth, storage, edge functions, and CLI management.
---

# Insforge Backend Platform & CLI Instructions

MedKnee uses Insforge (`@insforge/sdk` and `@insforge/cli`).

## Live Project Credentials
- **Insforge Project Host:** `6hwufx3i.us-east.insforge.app`
- **Base URL:** `https://6hwufx3i.us-east.insforge.app`
- **Anon API Key:** `ik_677b6362025e477c74e329ed9aac6a87`
- **SDK Client Location:** `src/lib/insforge.ts`

## CLI Commands for Backend Tasks
- **Link Project:** `npx insforge link`
- **Deploy Backend Services:** `npx insforge deploy`
- **Database Migrations:** `npx insforge db push`
- **Storage Management:** `npx insforge storage`

## Insforge SDK Usage Pattern
```typescript
import { createClient } from '@insforge/sdk';

export const insforge = createClient({
  baseUrl: import.meta.env.VITE_INSFORGE_URL,
  anonKey: import.meta.env.VITE_INSFORGE_ANON_KEY,
});
```
