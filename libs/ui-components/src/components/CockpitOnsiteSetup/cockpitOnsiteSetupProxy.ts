import type { TFunction } from 'i18next';

import type { CockpitOnsiteSetupValues, ProxyEntry, ProxyProtocolKind } from './types';
import { createEmptyProxyEntry } from './types';

export { createEmptyProxyEntry };

export const getProxyProtocolLabel = (protocol: ProxyProtocolKind, t: TFunction): string => {
  switch (protocol) {
    case 'HTTP':
      return t('HTTP');
    case 'HTTPS':
      return t('HTTPS');
    case 'HTTP_AND_HTTPS':
      return t('HTTP and HTTPS');
    default:
      return protocol;
  }
};

export const getProxyReviewProtocolLabel = (protocol: ProxyProtocolKind, t: TFunction): string => {
  switch (protocol) {
    case 'HTTP':
      return t('HTTP proxy');
    case 'HTTPS':
      return t('HTTPS proxy');
    case 'HTTP_AND_HTTPS':
      return t('HTTP and HTTPS proxy');
    default:
      return t('HTTP proxy');
  }
};

export const isProxyEntryConfigured = (entry: ProxyEntry): boolean =>
  entry.hostname.trim().length > 0 ||
  entry.port.trim().length > 0 ||
  entry.username.trim().length > 0 ||
  entry.password.trim().length > 0;

export const hasAnyProxyConfiguration = (values: CockpitOnsiteSetupValues): boolean =>
  values.proxyEntries.some(isProxyEntryConfigured);

const PROTOCOL_ORDER: ProxyProtocolKind[] = ['HTTPS', 'HTTP', 'HTTP_AND_HTTPS'];

export const getNextProxyProtocol = (entries: ProxyEntry[]): ProxyProtocolKind => {
  const usedProtocols = new Set(entries.map((entry) => entry.protocol));
  return PROTOCOL_ORDER.find((protocol) => !usedProtocols.has(protocol)) ?? 'HTTP';
};
