import type { ServiceEndpointReachabilityState } from './types';

export type ServiceEndpointReachabilityValidated = 'default' | 'success' | 'error';

const SERVICE_ENDPOINT_REACHABILITY_CHECK_ORDER: ServiceEndpointReachabilityState[] = [
  'success',
  'authFailed',
  'unreachable',
];

export const getNextServiceEndpointReachabilityState = (
  current: ServiceEndpointReachabilityState,
): ServiceEndpointReachabilityState => {
  if (current === 'idle') {
    return 'success';
  }
  const currentIndex = SERVICE_ENDPOINT_REACHABILITY_CHECK_ORDER.indexOf(current);
  if (currentIndex === -1 || currentIndex === SERVICE_ENDPOINT_REACHABILITY_CHECK_ORDER.length - 1) {
    return 'success';
  }
  return SERVICE_ENDPOINT_REACHABILITY_CHECK_ORDER[currentIndex + 1];
};

export const getServiceEndpointReachabilityValidated = (
  state: ServiceEndpointReachabilityState,
): ServiceEndpointReachabilityValidated => {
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

export const isServiceEndpointReachabilityVerified = (state: ServiceEndpointReachabilityState): boolean =>
  state === 'success';
