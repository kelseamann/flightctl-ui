import { FIGMA_EXISTING_ENROLLMENT_CREDENTIALS } from './cockpitOnsiteSetupConstants';

export type Ipv4Mode = 'dhcpv4' | 'static' | 'disabled';

export type Ipv6Mode = 'dhcpv6' | 'static' | 'disabled';

export type VlanMode = 'none' | 'enter';

export type ProxyProtocolKind = 'HTTP' | 'HTTPS' | 'HTTP_AND_HTTPS';

export type ProxyEntry = {
  protocol: ProxyProtocolKind;
  hostname: string;
  port: string;
  username: string;
  password: string;
};

export type EnrollmentCredentialsSource = 'existing' | 'new';

export type AuthenticationMethod = 'token' | 'username_password';

export type EnrollmentOutcome = 'idle' | 'running' | 'success' | 'failure';

export type EnrollmentFailureCode = 2 | 3 | 4;

export type LabelKeyValue = {
  key: string;
  value: string;
};

export type LabelMapping = {
  key: string;
  systemInfoField: string;
};

export type AliasMode = 'hostname' | 'custom';

export type IpAddressAvailabilityState = 'idle' | 'success' | 'formatError' | 'conflict';

export type ServiceEndpointReachabilityState = 'idle' | 'success' | 'authFailed' | 'unreachable';

export type HttpProxyReachabilityState = 'idle' | 'success' | 'authFailed' | 'unreachable';

export type CockpitOnsiteSetupValues = {
  selectedNetworkInterface: string;
  vlanMode: VlanMode;
  vlanId: string;
  ipv4Mode: Ipv4Mode;
  ipv4AutoDns: boolean;
  ipv4Address: string;
  ipv4AddressAvailability: IpAddressAvailabilityState;
  ipv4SubnetMask: string;
  ipv4Gateway: string;
  ipv4PrimaryDns: string;
  ipv4SecondaryDns: string;
  ipv6Mode: Ipv6Mode;
  ipv6AutoDns: boolean;
  ipv6Address: string;
  ipv6AddressAvailability: IpAddressAvailabilityState;
  ipv6Gateway: string;
  ipv6PrimaryDns: string;
  ipv6SecondaryDns: string;
  ntpServerHostnames: string[];
  httpProxyEnabled: boolean;
  proxyEntries: ProxyEntry[];
  proxyBypass: string;
  httpProxyTestUrl: string;
  httpProxyReachability: HttpProxyReachabilityState;
  flightControlEnrollmentEnabled: boolean;
  enrollmentCredentialsSource: EnrollmentCredentialsSource;
  existingCredentialId: string;
  serviceEndpoint: string;
  serviceEndpointFromCredential: boolean;
  serviceEndpointReachability: ServiceEndpointReachabilityState;
  authenticationMethod: AuthenticationMethod | '';
  flightControlToken: string;
  flightControlUsername: string;
  flightControlPassword: string;
  hostname: string;
  aliasMode: AliasMode;
  deviceAlias: string;
  customLabels: LabelKeyValue[];
  labelMappings: LabelMapping[];
};

export const createEmptyProxyEntry = (protocol: ProxyProtocolKind = 'HTTP'): ProxyEntry => ({
  protocol,
  hostname: '',
  port: '',
  username: '',
  password: '',
});

export const defaultCockpitOnsiteSetupValues: CockpitOnsiteSetupValues = {
  selectedNetworkInterface: 'eth0',
  vlanMode: 'none',
  vlanId: '',
  ipv4Mode: 'disabled',
  ipv4AutoDns: true,
  ipv4Address: '',
  ipv4AddressAvailability: 'idle',
  ipv4SubnetMask: '',
  ipv4Gateway: '',
  ipv4PrimaryDns: '',
  ipv4SecondaryDns: '',
  ipv6Mode: 'disabled',
  ipv6AutoDns: true,
  ipv6Address: '',
  ipv6AddressAvailability: 'idle',
  ipv6Gateway: '',
  ipv6PrimaryDns: '',
  ipv6SecondaryDns: '',
  ntpServerHostnames: [''],
  httpProxyEnabled: false,
  proxyEntries: [createEmptyProxyEntry('HTTP')],
  proxyBypass: 'localhost,127.0.0.1,::1',
  httpProxyTestUrl: '',
  httpProxyReachability: 'idle',
  flightControlEnrollmentEnabled: true,
  enrollmentCredentialsSource: 'existing',
  existingCredentialId: FIGMA_EXISTING_ENROLLMENT_CREDENTIALS[0]?.value ?? '',
  serviceEndpoint: FIGMA_EXISTING_ENROLLMENT_CREDENTIALS[0]?.server ?? '',
  serviceEndpointFromCredential: FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.length > 0,
  serviceEndpointReachability: 'idle',
  authenticationMethod: '',
  flightControlToken: '',
  flightControlUsername: '',
  flightControlPassword: '',
  hostname: '',
  aliasMode: 'hostname',
  deviceAlias: '',
  customLabels: [{ key: '', value: '' }],
  labelMappings: [{ key: '', systemInfoField: '' }],
};
