/// <reference types="vite/client" />

/* the Power Apps build's two test-account digests (src/powerapps/vite-plugin.ts powerAppsPage's `define`, the hosting
   trial's T2); never defined in any other build, and read only behind the mode test (src/powerapps/identity.ts) */
declare const __TALON_PA_TRIAL__: { admin: string; member: string } | undefined
