import { TFunction } from 'i18next';

import { FIGMA_EXISTING_ENROLLMENT_CREDENTIALS } from './cockpitOnsiteSetupConstants';
import { getEffectiveDeviceAlias } from './cockpitOnsiteSetupLabels';
import { getProxyReviewProtocolLabel } from './cockpitOnsiteSetupProxy';
import { maskSecret } from './cockpitOnsiteSetupSummary';
import { CockpitOnsiteSetupValues, IpAddressAvailabilityState, LabelKeyValue, LabelMapping, ProxyEntry, ServiceEndpointReachabilityState } from './types';

export type CockpitOnsiteSetupReviewItem = {
  id: string;
  label: string;
  value: string;
  testable?: boolean;
  stepTestResult?: 'passed' | 'failed';
};

export type CockpitOnsiteSetupReviewSection = {
  id: 'network' | 'network-services' | 'enrollment' | 'labels';
  title: string;
  items: CockpitOnsiteSetupReviewItem[];
};

const displayValue = (value: string, fallback: string): string => (value.trim() ? value.trim() : fallback);

const getIpAddressStepTestResult = (state: IpAddressAvailabilityState): 'passed' | 'failed' | undefined => {
  if (state === 'success') {
    return 'passed';
  }
  if (state === 'formatError' || state === 'conflict') {
    return 'failed';
  }
  return undefined;
};

const getServiceEndpointStepTestResult = (
  state: ServiceEndpointReachabilityState,
): 'passed' | 'failed' | undefined => {
  if (state === 'success') {
    return 'passed';
  }
  if (state === 'authFailed' || state === 'unreachable') {
    return 'failed';
  }
  return undefined;
};

const pushItem = (
  items: CockpitOnsiteSetupReviewItem[],
  id: string,
  label: string,
  value: string,
  options?: { testable?: boolean; omitIfEmpty?: boolean; stepTestResult?: 'passed' | 'failed' },
  emptyFallback = '—',
): void => {
  const trimmed = value.trim();
  if (options?.omitIfEmpty && !trimmed) {
    return;
  }
  items.push({
    id,
    label,
    value: displayValue(value, emptyFallback),
    testable: options?.testable && Boolean(trimmed),
    stepTestResult: options?.stepTestResult,
  });
};

const getIpv4ConnectionLabel = (values: CockpitOnsiteSetupValues, t: TFunction): string => {
  if (values.ipv4Mode === 'disabled') {
    return t('Disabled');
  }
  if (values.ipv4Mode === 'dhcpv4') {
    return t('Automatic (DHCPv4)');
  }
  return t('Manual (Static IP)');
};

const getIpv6ConnectionLabel = (values: CockpitOnsiteSetupValues, t: TFunction): string => {
  if (values.ipv6Mode === 'disabled') {
    return t('Disabled');
  }
  if (values.ipv6Mode === 'dhcpv6') {
    return t('Automatic (DHCPv6)');
  }
  return t('Manual (Static IP)');
};

const appendProxyReviewItems = (
  items: CockpitOnsiteSetupReviewItem[],
  entry: ProxyEntry,
  index: number,
  t: TFunction,
): void => {
  const prefix = `${entry.protocol.toLowerCase()}-${index}`;
  const hasConfig = entry.hostname.trim() || entry.port.trim() || entry.username.trim() || entry.password.trim();

  if (!hasConfig) {
    return;
  }

  pushItem(items, `${prefix}-proxy-status`, getProxyReviewProtocolLabel(entry.protocol, t), t('Configured'));
  pushItem(items, `${prefix}-proxy-hostname`, t('Proxy Hostname'), entry.hostname, {
    omitIfEmpty: true,
  });
  pushItem(items, `${prefix}-proxy-port`, t('Port'), entry.port, { omitIfEmpty: true });
  pushItem(items, `${prefix}-proxy-username`, t('Username'), entry.username, { omitIfEmpty: true });
  pushItem(items, `${prefix}-proxy-password`, t('Password'), maskSecret(entry.password), { omitIfEmpty: true });
};

const buildNetworkReviewSection = (values: CockpitOnsiteSetupValues, t: TFunction): CockpitOnsiteSetupReviewSection => {
  const items: CockpitOnsiteSetupReviewItem[] = [];

  pushItem(items, 'network-interface', t('Network interface'), values.selectedNetworkInterface);
  pushItem(items, 'vlan', t('VLAN ID'), values.vlanMode === 'enter' ? values.vlanId : t('No VLAN'));
  pushItem(items, 'ipv4-connection', t('IPv4 Connection'), getIpv4ConnectionLabel(values, t));

  if (values.ipv4Mode === 'static') {
    pushItem(items, 'ipv4-address', t('IPv4 Address'), values.ipv4Address, {
      testable: true,
      stepTestResult: getIpAddressStepTestResult(values.ipv4AddressAvailability),
    });
    pushItem(items, 'ipv4-subnet', t('Subnet Mask'), values.ipv4SubnetMask);
    pushItem(items, 'ipv4-gateway', t('Gateway IP'), values.ipv4Gateway);
  }

  if (values.ipv4Mode !== 'disabled') {
    pushItem(items, 'ipv4-dns-mode', t('IPv4 DNS Configuration'), values.ipv4AutoDns ? t('Automatic') : t('Manual'));
    if (!values.ipv4AutoDns) {
      pushItem(items, 'ipv4-primary-dns', t('Primary Server'), values.ipv4PrimaryDns);
      pushItem(items, 'ipv4-secondary-dns', t('Secondary Server'), values.ipv4SecondaryDns);
    }
  }

  pushItem(items, 'ipv6-connection', t('IPv6 Connection'), getIpv6ConnectionLabel(values, t));

  if (values.ipv6Mode === 'static') {
    pushItem(items, 'ipv6-address', t('IPv6 Address'), values.ipv6Address, {
      testable: true,
      stepTestResult: getIpAddressStepTestResult(values.ipv6AddressAvailability),
    });
    pushItem(items, 'ipv6-gateway', t('Gateway IP'), values.ipv6Gateway);
  }

  if (values.ipv6Mode !== 'disabled') {
    pushItem(items, 'ipv6-dns-mode', t('IPv6 DNS Configuration'), values.ipv6AutoDns ? t('Automatic') : t('Manual'));
    if (!values.ipv6AutoDns) {
      pushItem(items, 'ipv6-primary-dns', t('Primary Server'), values.ipv6PrimaryDns);
      pushItem(items, 'ipv6-secondary-dns', t('Secondary Server'), values.ipv6SecondaryDns);
    }
  }

  return { id: 'network', title: t('Network'), items };
};

const buildNetworkServicesReviewSection = (
  values: CockpitOnsiteSetupValues,
  t: TFunction,
): CockpitOnsiteSetupReviewSection => {
  const items: CockpitOnsiteSetupReviewItem[] = [];

  const configuredNtpServers = values.ntpServerHostnames.map((hostname) => hostname.trim()).filter(Boolean);
  if (configuredNtpServers.length === 0) {
    pushItem(items, 'ntp-servers', t('NTP Server Hostname'), t('No NTP servers configured'));
  } else {
    configuredNtpServers.forEach((hostname, index) => {
      pushItem(items, `ntp-server-${index}`, t('NTP Server Hostname'), hostname, { testable: true });
    });
  }

  if (values.httpProxyEnabled) {
    values.proxyEntries.forEach((entry, index) => {
      appendProxyReviewItems(items, entry, index, t);
    });
  }

  if (values.httpProxyEnabled && values.proxyEntries.some((entry) => entry.hostname.trim())) {
    pushItem(items, 'proxy-bypass', t('Bypass'), values.proxyBypass);
  }

  if (values.httpProxyEnabled) {
    pushItem(items, 'http-proxy-test-url', t('Internet test URL'), values.httpProxyTestUrl, {
      omitIfEmpty: true,
    });
  }

  if (!values.httpProxyEnabled) {
    pushItem(items, 'proxy-none', t('HTTP proxy'), t('No proxy configured'));
  }

  return { id: 'network-services', title: t('Network services'), items };
};

const buildEnrollmentReviewSection = (
  values: CockpitOnsiteSetupValues,
  t: TFunction,
): CockpitOnsiteSetupReviewSection => {
  const items: CockpitOnsiteSetupReviewItem[] = [];

  if (!values.flightControlEnrollmentEnabled) {
    pushItem(items, 'enrollment-skipped', t('Enrollment'), t('Red Hat Edge Manager enrollment skipped'));
    return { id: 'enrollment', title: t('Enrollment'), items };
  }

  if (values.enrollmentCredentialsSource === 'existing') {
    const credentialLabel =
      FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.find((option) => option.value === values.existingCredentialId)?.label ??
      values.existingCredentialId;
    pushItem(items, 'existing-credential', t('Credential'), credentialLabel);
    pushItem(items, 'flight-control-server', t('Enrollment credentials'), values.serviceEndpoint, {
      testable: true,
      stepTestResult: getServiceEndpointStepTestResult(values.serviceEndpointReachability),
    });
  } else if (values.enrollmentCredentialsSource === 'new') {
    pushItem(items, 'credential-source', t('Credentials'), t('Add a new credential'));
    pushItem(items, 'flight-control-server', t('Enrollment credentials'), values.serviceEndpoint, {
      testable: true,
      stepTestResult: getServiceEndpointStepTestResult(values.serviceEndpointReachability),
    });
    pushItem(
      items,
      'auth-method',
      t('Enrollment method'),
      values.authenticationMethod === 'token' ? t('Token') : t('Username and password'),
    );

    if (values.authenticationMethod === 'token') {
      pushItem(items, 'flight-control-token', t('Token'), maskSecret(values.flightControlToken));
    } else if (values.authenticationMethod === 'username_password') {
      pushItem(items, 'flight-control-username', t('Username'), values.flightControlUsername);
      pushItem(items, 'flight-control-password', t('Password'), maskSecret(values.flightControlPassword));
    }
  }

  return { id: 'enrollment', title: t('Enrollment'), items };
};

const isLabelRowComplete = (row: LabelKeyValue): boolean => row.key.trim().length > 0 || row.value.trim().length > 0;

const isMappingRowComplete = (row: LabelMapping): boolean =>
  row.key.trim().length > 0 || row.systemInfoField.trim().length > 0;

const buildLabelsReviewSection = (values: CockpitOnsiteSetupValues, t: TFunction): CockpitOnsiteSetupReviewSection => {
  const items: CockpitOnsiteSetupReviewItem[] = [];

  pushItem(items, 'hostname', t('Hostname'), values.hostname);
  pushItem(items, 'alias', t('Alias'), getEffectiveDeviceAlias(values));

  const customLabels = values.customLabels.filter(isLabelRowComplete);
  if (customLabels.length === 0) {
    pushItem(items, 'custom-labels', t('Custom labels'), t('No custom labels configured'));
  } else {
    customLabels.forEach((row, index) => {
      pushItem(items, `custom-label-${index}`, t('Label key'), `${row.key}: ${row.value}`);
    });
  }

  const mappings = values.labelMappings.filter(isMappingRowComplete);
  if (mappings.length === 0) {
    pushItem(items, 'label-mappings', t('Mapping'), t('No label mappings configured'));
  } else {
    mappings.forEach((row, index) => {
      pushItem(items, `label-mapping-${index}`, t('Label key'), `${row.key} → ${row.systemInfoField}`);
    });
  }

  return { id: 'labels', title: t('Device labels'), items };
};

export const buildCockpitOnsiteSetupReviewSections = (
  values: CockpitOnsiteSetupValues,
  t: TFunction,
): CockpitOnsiteSetupReviewSection[] => [
  buildNetworkReviewSection(values, t),
  buildNetworkServicesReviewSection(values, t),
  buildEnrollmentReviewSection(values, t),
  buildLabelsReviewSection(values, t),
];
