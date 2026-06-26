import { getEffectiveDeviceAlias } from './cockpitOnsiteSetupLabels';
import { CockpitOnsiteSetupValues, LabelKeyValue, LabelMapping, ProxyEntry } from './types';
import { isProxyEntryConfigured } from './cockpitOnsiteSetupProxy';

const hasRequiredValue = (value: string): boolean => value.trim().length > 0;

const isProxyEntryComplete = (entry: ProxyEntry): boolean =>
  hasRequiredValue(entry.hostname) &&
  hasRequiredValue(entry.port) &&
  hasRequiredValue(entry.username) &&
  hasRequiredValue(entry.password);

const isKeyValueRowComplete = (row: LabelKeyValue): boolean => {
  const hasKey = row.key.trim().length > 0;
  const hasValue = row.value.trim().length > 0;
  if (!hasKey && !hasValue) {
    return true;
  }
  return hasKey && hasValue;
};

const isMappingRowComplete = (row: LabelMapping): boolean => {
  const hasKey = row.key.trim().length > 0;
  const hasField = row.systemInfoField.trim().length > 0;
  if (!hasKey && !hasField) {
    return true;
  }
  return hasKey && hasField;
};

export const isNetworkStepValid = (values: CockpitOnsiteSetupValues): boolean => {
  if (values.ipv4Mode === 'disabled' && values.ipv6Mode === 'disabled') {
    return false;
  }

  if (values.vlanMode === 'enter' && !hasRequiredValue(values.vlanId)) {
    return false;
  }

  if (values.ipv4Mode === 'static') {
    if (
      !hasRequiredValue(values.ipv4Address) ||
      !hasRequiredValue(values.ipv4SubnetMask) ||
      !hasRequiredValue(values.ipv4Gateway)
    ) {
      return false;
    }
  }

  if (values.ipv4Mode !== 'disabled' && !values.ipv4AutoDns) {
    if (!hasRequiredValue(values.ipv4PrimaryDns) || !hasRequiredValue(values.ipv4SecondaryDns)) {
      return false;
    }
  }

  if (values.ipv6Mode === 'static') {
    if (!hasRequiredValue(values.ipv6Address) || !hasRequiredValue(values.ipv6Gateway)) {
      return false;
    }
  }

  if (values.ipv6Mode !== 'disabled' && !values.ipv6AutoDns) {
    if (!hasRequiredValue(values.ipv6PrimaryDns) || !hasRequiredValue(values.ipv6SecondaryDns)) {
      return false;
    }
  }

  return true;
};

export const isNetworkServicesStepValid = (values: CockpitOnsiteSetupValues): boolean => {
  if (!values.ntpServerHostnames.some((hostname) => hostname.trim().length > 0)) {
    return false;
  }

  if (values.httpProxyEnabled) {
    if (!values.proxyEntries.some(isProxyEntryComplete)) {
      return false;
    }

    if (!values.proxyEntries.every((entry) => !isProxyEntryConfigured(entry) || isProxyEntryComplete(entry))) {
      return false;
    }

    if (!hasRequiredValue(values.proxyBypass)) {
      return false;
    }
  }

  return true;
};

export const isEnrollmentStepValid = (values: CockpitOnsiteSetupValues): boolean => {
  if (!values.flightControlEnrollmentEnabled) {
    return true;
  }
  if (values.enrollmentCredentialsSource === 'new') {
    if (!hasRequiredValue(values.serviceEndpoint)) {
      return false;
    }
    if (!values.authenticationMethod) {
      return false;
    }
    if (values.authenticationMethod === 'token') {
      return hasRequiredValue(values.flightControlToken);
    }
    return hasRequiredValue(values.flightControlUsername) && hasRequiredValue(values.flightControlPassword);
  }
  if (values.enrollmentCredentialsSource === 'existing') {
    if (!hasRequiredValue(values.existingCredentialId)) {
      return false;
    }
    return hasRequiredValue(values.serviceEndpoint);
  }
  return false;
};

export const isLabelsStepValid = (values: CockpitOnsiteSetupValues): boolean => {
  if (!values.hostname.trim()) {
    return false;
  }
  if (!getEffectiveDeviceAlias(values)) {
    return false;
  }
  if (!values.customLabels.every(isKeyValueRowComplete)) {
    return false;
  }
  if (!values.labelMappings.every(isMappingRowComplete)) {
    return false;
  }
  return true;
};

export const isConfirmationStepValid = (values: CockpitOnsiteSetupValues): boolean => {
  void values;
  return true;
};
