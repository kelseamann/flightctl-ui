import * as React from 'react';
import {
  Alert,
  Button,
  Divider,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  InputGroupItem,
  Label,
  Radio,
  Stack,
  StackItem,
  TextInput,
  Title,
} from '@patternfly/react-core';
import { CheckIcon } from '@patternfly/react-icons/dist/js/icons/check-icon';
import { ExclamationCircleIcon } from '@patternfly/react-icons/dist/js/icons/exclamation-circle-icon';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { useTranslation } from '../../../hooks/useTranslation';
import InputGroupHeading from '../../common/InputGroupHeading';
import { FCTL_FORM_GROUP_FIELD_STACK_CLASS } from '../../common/fctlFormGroupField';
import ClearableTextInput from '../ClearableTextInput';
import {
  type IpAddressAvailabilityState,
  getIpAddressAvailabilityValidated,
  getNextIpAddressAvailabilityState,
} from '../cockpitOnsiteSetupIpAddressAvailability';
import { FIGMA_NETWORK_INTERFACES } from '../cockpitOnsiteSetupConstants';
import OptionalFeatureSwitch from '../OptionalFeatureSwitch';
import type { Ipv4Mode, Ipv6Mode, VlanMode } from '../types';
import type { CockpitOnsiteSetupStepProps } from './CockpitOnsiteSetupStepProps';

const CockpitOnsiteSetupNetworkStep = ({ values, onChange }: CockpitOnsiteSetupStepProps) => {
  const { t } = useTranslation();

  const isIpv4Enabled = values.ipv4Mode !== 'disabled';
  const isIpv6Enabled = values.ipv6Mode !== 'disabled';
  const isVlanEnabled = values.vlanMode === 'enter';
  const needsIpv4StaticFields = values.ipv4Mode === 'static';
  const needsIpv4DnsFields = isIpv4Enabled && !values.ipv4AutoDns;
  const needsIpv6StaticFields = values.ipv6Mode === 'static';
  const needsIpv6DnsFields = isIpv6Enabled && !values.ipv6AutoDns;
  const needsIpProtocolWarning = !isIpv4Enabled && !isIpv6Enabled;

  const handleIpv4ModeChange = (mode: Ipv4Mode) => {
    onChange({
      ipv4Mode: mode,
      ...(mode !== 'static' ? { ipv4AddressAvailability: 'idle' as const } : {}),
    });
  };

  const handleIpv6ModeChange = (mode: Ipv6Mode) => {
    onChange({
      ipv6Mode: mode,
      ...(mode !== 'static' ? { ipv6AddressAvailability: 'idle' as const } : {}),
    });
  };

  const handleVlanSwitch = (enabled: boolean) => {
    onChange({
      vlanMode: (enabled ? 'enter' : 'none') as VlanMode,
      vlanId: enabled ? values.vlanId : '',
    });
  };

  const handleIpv4Switch = (enabled: boolean) => {
    if (!enabled) {
      onChange({ ipv4Mode: 'disabled', ipv4AddressAvailability: 'idle' });
      return;
    }
    onChange({ ipv4Mode: values.ipv4Mode === 'disabled' ? 'dhcpv4' : values.ipv4Mode });
  };

  const handleIpv6Switch = (enabled: boolean) => {
    if (!enabled) {
      onChange({ ipv6Mode: 'disabled', ipv6AddressAvailability: 'idle' });
      return;
    }
    onChange({ ipv6Mode: values.ipv6Mode === 'disabled' ? 'dhcpv6' : values.ipv6Mode });
  };

  const ipExamplePlaceholder = t('Ex. 192.168.1.1, 8.8.8.8');
  const ipv6ExamplePlaceholder = t('Ex. 2001:db8::1');

  const handleIpv4AddressChange = (_event: React.FormEvent<HTMLInputElement>, address: string) => {
    onChange({
      ipv4Address: address,
      ...(values.ipv4AddressAvailability !== 'idle' ? { ipv4AddressAvailability: 'idle' as const } : {}),
    });
  };

  const handleIpv6AddressChange = (_event: React.FormEvent<HTMLInputElement>, address: string) => {
    onChange({
      ipv6Address: address,
      ...(values.ipv6AddressAvailability !== 'idle' ? { ipv6AddressAvailability: 'idle' as const } : {}),
    });
  };

  const handleCheckIpv4Availability = () => {
    onChange({
      ipv4AddressAvailability: getNextIpAddressAvailabilityState(values.ipv4AddressAvailability),
    });
  };

  const handleCheckIpv6Availability = () => {
    onChange({
      ipv6AddressAvailability: getNextIpAddressAvailabilityState(values.ipv6AddressAvailability),
    });
  };

  const renderIpAddressHelperText = (protocol: 'ipv4' | 'ipv6', state: IpAddressAvailabilityState) => {
    switch (state) {
      case 'success':
        return (
          <HelperTextItem variant="success" icon={<CheckIcon aria-hidden />}>
            {protocol === 'ipv4'
              ? t('This IPv4 address is available on the selected network interface.')
              : t('This IPv6 address is available on the selected network interface.')}
          </HelperTextItem>
        );
      case 'formatError':
        return (
          <HelperTextItem variant="error" icon={<ExclamationCircleIcon aria-hidden />}>
            {protocol === 'ipv4'
              ? t('Enter a valid IPv4 address, for example 192.168.1.10.')
              : t('Enter a valid IPv6 address, for example 2001:db8::1.')}
          </HelperTextItem>
        );
      case 'conflict':
        return (
          <HelperTextItem variant="error" icon={<ExclamationCircleIcon aria-hidden />}>
            {protocol === 'ipv4'
              ? t('This IPv4 address is already in use by another device on the network.')
              : t('This IPv6 address is already in use by another device on the network.')}
          </HelperTextItem>
        );
      default:
        return (
          <HelperTextItem>
            {protocol === 'ipv4' ? t('Enter the full IPv4 address') : t('Enter the full IPv6 address')}
          </HelperTextItem>
        );
    }
  };

  return (
    <Stack hasGutter>
      <StackItem>
        <Title headingLevel="h1" size="2xl" className="fctl-cockpit-step-page-title">
          {t('Network')}
        </Title>
        <p className="fctl-cockpit-step-description fctl-cockpit-step-description--spaced-lg">
          {t(
            "If you don't see your network, there's something you need to reconfigure so the device can see it. Diagnose the issue and refresh this page.",
          )}
        </p>
        <Table aria-label={t('Network interfaces')} variant="compact" borders={false}>
          <Thead>
            <Tr>
              <Th screenReaderText={t('Select interface')} />
              <Th>{t('Name')}</Th>
              <Th>{t('Type')}</Th>
              <Th>{t('MAC address')}</Th>
              <Th>{t('Vendor and model')}</Th>
              <Th>{t('Speed')}</Th>
              <Th>{t('State')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {FIGMA_NETWORK_INTERFACES.map((iface) => {
              const isSelected = values.selectedNetworkInterface === iface.device;
              return (
                <Tr key={iface.device}>
                  <Td>
                    <Radio
                      id={`network-interface-select-${iface.device}`}
                      name="network-interface"
                      isChecked={isSelected}
                      onChange={() => onChange({ selectedNetworkInterface: iface.device })}
                      aria-label={t('Select {{name}}', { name: iface.device })}
                    />
                  </Td>
                  <Td dataLabel={t('Name')}>{iface.device}</Td>
                  <Td dataLabel={t('Type')}>{iface.type}</Td>
                  <Td dataLabel={t('MAC address')}>{iface.macAddress}</Td>
                  <Td dataLabel={t('Vendor and model')}>{iface.driver}</Td>
                  <Td dataLabel={t('Speed')}>{iface.speed}</Td>
                  <Td dataLabel={t('State')}>
                    <Label color="green">{t('Connected')}</Label>
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </StackItem>

      <StackItem>
        <div className={FCTL_FORM_GROUP_FIELD_STACK_CLASS}>
          <OptionalFeatureSwitch
            fieldId="onsite-vlan-enabled"
            headingId="onsite-vlan-enabled-heading"
            label={t('VLAN ID')}
            isChecked={isVlanEnabled}
            onChange={handleVlanSwitch}
          >
            <FormGroup fieldId="onsite-vlan-id" isStack>
              <InputGroupHeading id="onsite-vlan-id-heading" isRequired>
                {t('VLAN ID')}
              </InputGroupHeading>
              <TextInput
                id="onsite-vlan-id"
                aria-labelledby="onsite-vlan-id-heading"
                required
                value={values.vlanId}
                onChange={(_e, v) => onChange({ vlanId: v })}
                placeholder={t('Enter a number from 1-4094')}
              />
              <FormHelperText>
                <HelperText>
                  <HelperTextItem>{t('Enter the 802.1Q VLAN ID assigned to this port')}</HelperTextItem>
                </HelperText>
              </FormHelperText>
            </FormGroup>
          </OptionalFeatureSwitch>
        </div>
      </StackItem>

      <StackItem>
        <Divider />
      </StackItem>

      <StackItem>
        <Title headingLevel="h2" size="md" className="fctl-cockpit-step-section-title">
          {t('IP Settings')}
        </Title>
        <div className={FCTL_FORM_GROUP_FIELD_STACK_CLASS}>
          <OptionalFeatureSwitch
            fieldId="onsite-ipv4-enabled"
            headingId="onsite-ipv4-enabled-heading"
            label={t('IPv4')}
            isChecked={isIpv4Enabled}
            onChange={handleIpv4Switch}
          >
            <InputGroupHeading id="onsite-ipv4-mode-heading">{t('IPv4 Connection')}</InputGroupHeading>
            <div
              className="fctl-radio-choice-card__options"
              role="radiogroup"
              aria-labelledby="onsite-ipv4-mode-heading"
            >
              <Radio
                id="ipv4-dhcpv4"
                name="ipv4-mode"
                label={t('Automatic (DHCPv4)')}
                isChecked={values.ipv4Mode === 'dhcpv4'}
                onChange={() => handleIpv4ModeChange('dhcpv4')}
              />
              <Radio
                id="ipv4-static"
                name="ipv4-mode"
                label={t('Manual (Static IP)')}
                isChecked={values.ipv4Mode === 'static'}
                onChange={() => handleIpv4ModeChange('static')}
              />
              {needsIpv4StaticFields && (
                <div className="fctl-radio-revealed-fields" aria-labelledby="ipv4-static">
                  <FormGroup fieldId="onsite-ipv4-address" isStack>
                    <InputGroupHeading id="onsite-ipv4-address-heading" isRequired>
                      {t('IPv4 Address')}
                    </InputGroupHeading>
                    <ClearableTextInput
                      id="onsite-ipv4-address"
                      aria-labelledby="onsite-ipv4-address-heading"
                      required
                      value={values.ipv4Address}
                      onChange={handleIpv4AddressChange}
                      placeholder={ipExamplePlaceholder}
                      validated={getIpAddressAvailabilityValidated(values.ipv4AddressAvailability)}
                      className="fctl-cockpit-ipv4-address-input-group"
                    >
                      <InputGroupItem>
                        <Button variant="secondary" onClick={handleCheckIpv4Availability}>
                          {t('Check availability')}
                        </Button>
                      </InputGroupItem>
                    </ClearableTextInput>
                    <FormHelperText>
                      <HelperText>{renderIpAddressHelperText('ipv4', values.ipv4AddressAvailability)}</HelperText>
                    </FormHelperText>
                  </FormGroup>
                  <FormGroup fieldId="onsite-ipv4-subnet-mask" isStack>
                    <InputGroupHeading id="onsite-ipv4-subnet-mask-heading" isRequired>
                      {t('Subnet Mask')}
                    </InputGroupHeading>
                    <ClearableTextInput
                      id="onsite-ipv4-subnet-mask"
                      aria-labelledby="onsite-ipv4-subnet-mask-heading"
                      required
                      value={values.ipv4SubnetMask}
                      onChange={(_e, v) => onChange({ ipv4SubnetMask: v })}
                      placeholder={t('255.255.255.0 or /24')}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>
                          {t('Enter either the full IPv4 netmask or a plain number 0-32')}
                        </HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                  <FormGroup fieldId="onsite-ipv4-gateway" isStack>
                    <InputGroupHeading id="onsite-ipv4-gateway-heading" isRequired>
                      {t('Gateway IP')}
                    </InputGroupHeading>
                    <ClearableTextInput
                      id="onsite-ipv4-gateway"
                      aria-labelledby="onsite-ipv4-gateway-heading"
                      required
                      value={values.ipv4Gateway}
                      onChange={(_e, v) => onChange({ ipv4Gateway: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>{t('Enter the full Gateway IP address')}</HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                </div>
              )}
            </div>
            <InputGroupHeading id="onsite-ipv4-dns-heading">{t('IPv4 DNS Configuration')}</InputGroupHeading>
            <div
              className="fctl-radio-choice-card__options"
              role="radiogroup"
              aria-labelledby="onsite-ipv4-dns-heading"
            >
              <Radio
                id="ipv4-dns-automatic"
                name="ipv4-dns"
                label={t('Automatic')}
                isChecked={values.ipv4AutoDns}
                onChange={() => onChange({ ipv4AutoDns: true })}
              />
              <Radio
                id="ipv4-dns-manual"
                name="ipv4-dns"
                label={t('Manual')}
                isChecked={!values.ipv4AutoDns}
                onChange={() => onChange({ ipv4AutoDns: false })}
              />
              {needsIpv4DnsFields && (
                <div className="fctl-radio-revealed-fields" aria-labelledby="ipv4-dns-manual">
                  <FormGroup fieldId="onsite-ipv4-primary-dns" isStack>
                    <InputGroupHeading id="onsite-ipv4-primary-dns-heading" isRequired>
                      {t('Primary Server')}
                    </InputGroupHeading>
                    <TextInput
                      id="onsite-ipv4-primary-dns"
                      aria-labelledby="onsite-ipv4-primary-dns-heading"
                      required
                      value={values.ipv4PrimaryDns}
                      onChange={(_e, v) => onChange({ ipv4PrimaryDns: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>{t('Enter the ful IPv4 address')}</HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                  <FormGroup fieldId="onsite-ipv4-secondary-dns" isStack>
                    <InputGroupHeading id="onsite-ipv4-secondary-dns-heading" isRequired>
                      {t('Secondary Server')}
                    </InputGroupHeading>
                    <TextInput
                      id="onsite-ipv4-secondary-dns"
                      aria-labelledby="onsite-ipv4-secondary-dns-heading"
                      required
                      value={values.ipv4SecondaryDns}
                      onChange={(_e, v) => onChange({ ipv4SecondaryDns: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>{t('Enter the full IPv4 address')}</HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                </div>
              )}
            </div>
          </OptionalFeatureSwitch>

          <OptionalFeatureSwitch
            fieldId="onsite-ipv6-enabled"
            headingId="onsite-ipv6-enabled-heading"
            label={t('IPv6')}
            isChecked={isIpv6Enabled}
            onChange={handleIpv6Switch}
          >
            <InputGroupHeading id="onsite-ipv6-mode-heading">{t('IPv6 Connection')}</InputGroupHeading>
            <div
              className="fctl-radio-choice-card__options"
              role="radiogroup"
              aria-labelledby="onsite-ipv6-mode-heading"
            >
              <Radio
                id="ipv6-dhcpv6"
                name="ipv6-mode"
                label={t('Automatic (DHCPv6)')}
                isChecked={values.ipv6Mode === 'dhcpv6'}
                onChange={() => handleIpv6ModeChange('dhcpv6')}
              />
              <Radio
                id="ipv6-static"
                name="ipv6-mode"
                label={t('Manual (Static IP)')}
                isChecked={values.ipv6Mode === 'static'}
                onChange={() => handleIpv6ModeChange('static')}
              />
              {needsIpv6StaticFields && (
                <div className="fctl-radio-revealed-fields" aria-labelledby="ipv6-static">
                  <FormGroup fieldId="onsite-ipv6-address" isStack>
                    <InputGroupHeading id="onsite-ipv6-address-heading" isRequired>
                      {t('IPv6 Address')}
                    </InputGroupHeading>
                    <ClearableTextInput
                      id="onsite-ipv6-address"
                      aria-labelledby="onsite-ipv6-address-heading"
                      required
                      value={values.ipv6Address}
                      onChange={handleIpv6AddressChange}
                      placeholder={ipv6ExamplePlaceholder}
                      validated={getIpAddressAvailabilityValidated(values.ipv6AddressAvailability)}
                      className="fctl-cockpit-ipv4-address-input-group"
                    >
                      <InputGroupItem>
                        <Button variant="secondary" onClick={handleCheckIpv6Availability}>
                          {t('Check availability')}
                        </Button>
                      </InputGroupItem>
                    </ClearableTextInput>
                    <FormHelperText>
                      <HelperText>{renderIpAddressHelperText('ipv6', values.ipv6AddressAvailability)}</HelperText>
                    </FormHelperText>
                  </FormGroup>
                  <FormGroup fieldId="onsite-ipv6-gateway" isStack>
                    <InputGroupHeading id="onsite-ipv6-gateway-heading" isRequired>
                      {t('Gateway IP')}
                    </InputGroupHeading>
                    <TextInput
                      id="onsite-ipv6-gateway"
                      aria-labelledby="onsite-ipv6-gateway-heading"
                      required
                      value={values.ipv6Gateway}
                      onChange={(_e, v) => onChange({ ipv6Gateway: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>{t('Enter the full IPv4 address')}</HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                </div>
              )}
            </div>
            <InputGroupHeading id="onsite-ipv6-dns-heading">{t('IPv6 DNS Configuration')}</InputGroupHeading>
            <div
              className="fctl-radio-choice-card__options"
              role="radiogroup"
              aria-labelledby="onsite-ipv6-dns-heading"
            >
              <Radio
                id="ipv6-dns-automatic"
                name="ipv6-dns"
                label={t('Automatic')}
                isChecked={values.ipv6AutoDns}
                onChange={() => onChange({ ipv6AutoDns: true })}
              />
              <Radio
                id="ipv6-dns-manual"
                name="ipv6-dns"
                label={t('Manual')}
                isChecked={!values.ipv6AutoDns}
                onChange={() => onChange({ ipv6AutoDns: false })}
              />
              {needsIpv6DnsFields && (
                <div className="fctl-radio-revealed-fields" aria-labelledby="ipv6-dns-manual">
                  <FormGroup fieldId="onsite-ipv6-primary-dns" isStack>
                    <InputGroupHeading id="onsite-ipv6-primary-dns-heading" isRequired>
                      {t('Primary Server')}
                    </InputGroupHeading>
                    <TextInput
                      id="onsite-ipv6-primary-dns"
                      aria-labelledby="onsite-ipv6-primary-dns-heading"
                      required
                      value={values.ipv6PrimaryDns}
                      onChange={(_e, v) => onChange({ ipv6PrimaryDns: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>{t('Enter the full IPv6 address')}</HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                  <FormGroup fieldId="onsite-ipv6-secondary-dns" isStack>
                    <InputGroupHeading id="onsite-ipv6-secondary-dns-heading" isRequired>
                      {t('Secondary Server')}
                    </InputGroupHeading>
                    <TextInput
                      id="onsite-ipv6-secondary-dns"
                      aria-labelledby="onsite-ipv6-secondary-dns-heading"
                      required
                      value={values.ipv6SecondaryDns}
                      onChange={(_e, v) => onChange({ ipv6SecondaryDns: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                    <FormHelperText>
                      <HelperText>
                        <HelperTextItem>{t('Enter the full IPv6 address')}</HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  </FormGroup>
                </div>
              )}
            </div>
          </OptionalFeatureSwitch>
        </div>
        {needsIpProtocolWarning && (
          <Alert
            isInline
            variant="warning"
            title={t('Configure IPv4, IPv6, or both to continue.')}
            className="fctl-cockpit-ip-protocol-warning"
          />
        )}
      </StackItem>
    </Stack>
  );
};

export default CockpitOnsiteSetupNetworkStep;
