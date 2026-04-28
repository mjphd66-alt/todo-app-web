declare module 'next-pwa' {
  import { NextConfig } from 'next';

  interface PWAConfig {
    dest?: string;
    register?: boolean;
    skipWaiting?: boolean;
    disable?: boolean;
    scope?: string;
    sw?: string;
    cacheOnFrontEndNav?: boolean;
    aggressiveFrontEndNavCaching?: boolean;
    reloadOnOnline?: boolean;
    dynamicStartUrl?: boolean;
    dynamicStartUrlRedirect?: boolean;
    publicPath?: string;
    buildExcludes?: string[];
    extendManifest?: (manifest: any) => any;
  }

  function withPWAInit(config?: PWAConfig): (nextConfig: NextConfig) => NextConfig;

  export default withPWAInit;
}