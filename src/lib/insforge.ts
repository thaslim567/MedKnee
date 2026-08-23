import { createClient } from '@insforge/sdk';

export const insforgeUrl = import.meta.env.VITE_INSFORGE_URL || 'https://6hwufx3i.us-east.insforge.app';
export const insforgeAnonKey = import.meta.env.VITE_INSFORGE_ANON_KEY || 'ik_677b6362025e477c74e329ed9aac6a87';

export const insforge = createClient({
  baseUrl: insforgeUrl,
  anonKey: insforgeAnonKey,
});
