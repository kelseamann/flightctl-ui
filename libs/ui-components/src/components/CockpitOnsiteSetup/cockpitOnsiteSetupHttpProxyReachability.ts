import type { HttpProxyReachabilityState } from './types';

export type HttpProxyReachabilityValidated = 'default' | 'success' | 'error';

const HTTP_PROXY_REACHABILITY_CHECK_ORDER: HttpProxyReachabilityState[] = ['success', 'authFailed', 'unreachable'];

export const getNextHttpProxyReachabilityState = (current: HttpProxyReachabilityState): HttpProxyReachabilityState => {
  if (current === 'idle') {
    return 'success';
  }
  const currentIndex = HTTP_PROXY_REACHABILITY_CHECK_ORDER.indexOf(current);
  if (currentIndex === -1 || currentIndex === HTTP_PROXY_REACHABILITY_CHECK_ORDER.length - 1) {
    return 'success';
  }
  return HTTP_PROXY_REACHABILITY_CHECK_ORDER[currentIndex + 1];
};

export const getHttpProxyReachabilityValidated = (state: HttpProxyReachabilityState): HttpProxyReachabilityValidated => {
  switch (state) {
    case 'success':
      return 'success';
    case 'authFailed':
    case 'unreachable':
      return 'error';
    default:
      return 'default';
  }
};

export const isHttpProxyReachabilityVerified = (state: HttpProxyReachabilityState): boolean => state === 'success';
