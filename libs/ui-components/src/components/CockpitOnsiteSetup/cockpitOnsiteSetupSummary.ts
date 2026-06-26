import { TFunction } from 'i18next';

import { FIGMA_EXISTING_ENROLLMENT_CREDENTIALS } from './cockpitOnsiteSetupConstants';
import { getProxyProtocolLabel } from './cockpitOnsiteSetupProxy';
import { getEffectiveDeviceAlias } from './cockpitOnsiteSetupLabels';
import { CockpitOnsiteSetupValues } from './types';

export const getDeviceInfoSummary = (values: CockpitOnsiteSetupValues, t: TFunction): string => {
  const hostname = values.hostname.trim() || t('example-endpoint-123');
  const alias = getEffectiveDeviceAlias(values);
  if (values.aliasMode === 'custom' && alias && alias !== values.hostname.trim()) {
    return `${hostname} · ${alias}`;
  }
  return hostname;
};

export const getNetworkSummary = (values: CockpitOnsiteSetupValues, t: TFunction): string => {
  const connection = `${values.selectedNetworkInterface} (${t('Ethernet')})`;
  const vlan = values.vlanMode === 'enter' && values.vlanId.trim() ? `${t('VLAN')}: ${values.vlanId}` : t('No VLAN');
  const ipv4 =
    values.ipv4Mode === 'disabled'
      ? t('Disabled')
      : values.ipv4Mode === 'dhcpv4'
        ? t('Automatic (DHCPv4)')
        : t('Manual (Static IP)');
  const ipv6 =
    values.ipv6Mode === 'disabled'
      ? t('Disabled')
      : values.ipv6Mode === 'dhcpv6'
        ? t('Automatic (DHCPv6)')
        : t('Manual (Static IP)');
  const configuredNtpServers = values.ntpServerHostnames.map((hostname) => hostname.trim()).filter(Boolean);
  const ntp = configuredNtpServers.length > 0 ? configuredNtpServers.join(', ') : t('No NTP servers configured');

  const proxyParts = values.httpProxyEnabled
    ? values.proxyEntries
        .filter((entry) => entry.hostname.trim())
        .map((entry) => {
          const portSuffix = entry.port.trim() ? `:${entry.port.trim()}` : '';
          return `${getProxyProtocolLabel(entry.protocol, t)}://${entry.hostname.trim()}${portSuffix}`;
        })
    : [];
  const proxy = proxyParts.length > 0 ? proxyParts.join(', ') : t('No proxy configured');
  return [connection, vlan, ipv4, ipv6, ntp, proxy].join(' · ');
};

export const getEnrollmentConfigSummary = (values: CockpitOnsiteSetupValues, t: TFunction): string => {
  if (!values.flightControlEnrollmentEnabled) {
    return t('Red Hat Edge Manager enrollment skipped');
  }
  if (values.enrollmentCredentialsSource === 'new') {
    return t('Set new credentials');
  }
  if (values.enrollmentCredentialsSource === 'existing') {
    const credentialLabel =
      FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.find((option) => option.value === values.existingCredentialId)?.label ??
      values.existingCredentialId;
    return credentialLabel || values.serviceEndpoint;
  }
  return t('Select credentials');
};

export const maskSecret = (value: string): string => (value ? '••••••••' : '—');

export const getEnrollmentFailureMessage = (
  _code: import('./types').EnrollmentFailureCode | undefined,
  t: TFunction,
): string => t('Return to the device Cockpit session to review flightctl-agent output and retry.');
