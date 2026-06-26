export type IpAddressAvailabilityState = 'idle' | 'success' | 'formatError' | 'conflict';

export type IpAddressAvailabilityValidated = 'default' | 'success' | 'error';

const IP_ADDRESS_AVAILABILITY_CHECK_ORDER: IpAddressAvailabilityState[] = ['success', 'formatError', 'conflict'];

export const getNextIpAddressAvailabilityState = (current: IpAddressAvailabilityState): IpAddressAvailabilityState => {
  if (current === 'idle') {
    return 'success';
  }
  const currentIndex = IP_ADDRESS_AVAILABILITY_CHECK_ORDER.indexOf(current);
  if (currentIndex === -1 || currentIndex === IP_ADDRESS_AVAILABILITY_CHECK_ORDER.length - 1) {
    return 'success';
  }
  return IP_ADDRESS_AVAILABILITY_CHECK_ORDER[currentIndex + 1];
};

export const getIpAddressAvailabilityValidated = (
  state: IpAddressAvailabilityState,
): IpAddressAvailabilityValidated => {
  switch (state) {
    case 'success':
      return 'success';
    case 'formatError':
    case 'conflict':
      return 'error';
    default:
      return 'default';
  }
};

export const isIpAddressAvailabilityVerified = (state: IpAddressAvailabilityState): boolean => state === 'success';
