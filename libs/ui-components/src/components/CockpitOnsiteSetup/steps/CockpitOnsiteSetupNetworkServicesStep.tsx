import * as React from 'react';
import {
  Button,
  Divider,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  InputGroup,
  InputGroupItem,
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectOption,
  Stack,
  StackItem,
  TextInput,
  Title,
} from '@patternfly/react-core';
import { CheckIcon } from '@patternfly/react-icons/dist/js/icons/check-icon';
import { ExclamationCircleIcon } from '@patternfly/react-icons/dist/js/icons/exclamation-circle-icon';
import PlusCircleIcon from '@patternfly/react-icons/dist/js/icons/plus-circle-icon';
import MinusCircleIcon from '@patternfly/react-icons/dist/js/icons/minus-circle-icon';

import { useTranslation } from '../../../hooks/useTranslation';
import InputGroupHeading from '../../common/InputGroupHeading';
import { FCTL_FORM_GROUP_FIELD_STACK_CLASS, FCTL_LABEL_FIELD_ADD_ACTION_CLASS } from '../../common/fctlFormGroupField';
import OptionalFeatureSwitch from '../OptionalFeatureSwitch';
import {
  getHttpProxyReachabilityValidated,
  getNextHttpProxyReachabilityState,
} from '../cockpitOnsiteSetupHttpProxyReachability';
import { createEmptyProxyEntry, getNextProxyProtocol, getProxyProtocolLabel } from '../cockpitOnsiteSetupProxy';
import type { HttpProxyReachabilityState, ProxyProtocolKind } from '../types';
import type { CockpitOnsiteSetupStepProps } from './CockpitOnsiteSetupStepProps';

const hasRequiredValue = (value: string): boolean => value.trim().length > 0;

const isProxyEntryComplete = (entry: CockpitOnsiteSetupStepProps['values']['proxyEntries'][number]): boolean =>
  hasRequiredValue(entry.hostname) &&
  hasRequiredValue(entry.port) &&
  hasRequiredValue(entry.username) &&
  hasRequiredValue(entry.password);

const CockpitOnsiteSetupNetworkServicesStep = ({ values, onChange }: CockpitOnsiteSetupStepProps) => {
  const { t } = useTranslation();
  const [openProxyProtocolIndex, setOpenProxyProtocolIndex] = React.useState<number | null>(null);

  const resetHttpProxyReachabilityPatch = () =>
    values.httpProxyReachability !== 'idle' ? { httpProxyReachability: 'idle' as const } : {};

  const hasConfiguredProxy =
    values.httpProxyEnabled && values.proxyEntries.some(isProxyEntryComplete);
  const canTestHttpProxy = hasConfiguredProxy && hasRequiredValue(values.httpProxyTestUrl);

  const handleHttpProxySwitch = (enabled: boolean) => {
    if (enabled) {
      onChange({ httpProxyEnabled: true });
      return;
    }
    onChange({
      httpProxyEnabled: false,
      proxyEntries: [createEmptyProxyEntry('HTTP')],
      proxyBypass: 'localhost,127.0.0.1,::1',
      httpProxyTestUrl: '',
      httpProxyReachability: 'idle',
    });
  };

  const updateProxyEntry = (index: number, patch: Partial<(typeof values.proxyEntries)[number]>) => {
    onChange({
      proxyEntries: values.proxyEntries.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
      ...resetHttpProxyReachabilityPatch(),
    });
  };

  const handleProxyProtocolSelect = (
    index: number,
    _event: React.MouseEvent | undefined,
    value: string | number | undefined,
  ) => {
    if (value === undefined) {
      return;
    }
    updateProxyEntry(index, { protocol: value as ProxyProtocolKind });
    setOpenProxyProtocolIndex(null);
  };

  const addProxyEntry = () => {
    onChange({
      proxyEntries: [...values.proxyEntries, createEmptyProxyEntry(getNextProxyProtocol(values.proxyEntries))],
      ...resetHttpProxyReachabilityPatch(),
    });
  };

  const removeProxyEntry = (index: number) => {
    if (index === 0) {
      onChange({
        proxyEntries: values.proxyEntries.map((entry, i) => (i === 0 ? createEmptyProxyEntry(entry.protocol) : entry)),
        ...resetHttpProxyReachabilityPatch(),
      });
      return;
    }
    onChange({
      proxyEntries: values.proxyEntries.filter((_, i) => i !== index),
      ...resetHttpProxyReachabilityPatch(),
    });
    setOpenProxyProtocolIndex((current) => {
      if (current === null) {
        return null;
      }
      if (current === index) {
        return null;
      }
      return current > index ? current - 1 : current;
    });
  };

  const ipExamplePlaceholder = t('Ex. 192.168.1.1, 8.8.8.8');

  const updateNtpServerHostname = (index: number, hostname: string) => {
    onChange({
      ntpServerHostnames: values.ntpServerHostnames.map((entry, i) => (i === index ? hostname : entry)),
    });
  };

  const addNtpServer = () => {
    onChange({ ntpServerHostnames: [...values.ntpServerHostnames, ''] });
  };

  const removeNtpServer = (index: number) => {
    if (index === 0) {
      onChange({
        ntpServerHostnames: values.ntpServerHostnames.map((entry, i) => (i === 0 ? '' : entry)),
      });
      return;
    }
    onChange({ ntpServerHostnames: values.ntpServerHostnames.filter((_, i) => i !== index) });
  };

  const handleHttpProxyTestUrlChange = (_event: React.FormEvent<HTMLInputElement>, testUrl: string) => {
    onChange({
      httpProxyTestUrl: testUrl,
      ...resetHttpProxyReachabilityPatch(),
    });
  };

  const handleTestHttpProxy = () => {
    onChange({
      httpProxyReachability: getNextHttpProxyReachabilityState(values.httpProxyReachability),
    });
  };

  const renderHttpProxyHelperText = (state: HttpProxyReachabilityState) => {
    switch (state) {
      case 'success':
        return (
          <HelperTextItem variant="success" icon={<CheckIcon aria-hidden />}>
            {t('The proxy can reach this URL on the public internet.')}
          </HelperTextItem>
        );
      case 'authFailed':
        return (
          <HelperTextItem variant="error" icon={<ExclamationCircleIcon aria-hidden />}>
            {t('The proxy rejected these credentials.')}
          </HelperTextItem>
        );
      case 'unreachable':
        return (
          <HelperTextItem variant="error" icon={<ExclamationCircleIcon aria-hidden />}>
            {t('Unable to reach this URL through the proxy. Check the hostname, port, and bypass list.')}
          </HelperTextItem>
        );
      default:
        if (!values.httpProxyEnabled) {
          return (
            <HelperTextItem>
              {t('Turn on HTTP proxy to configure proxy settings and run this test.')}
            </HelperTextItem>
          );
        }
        if (!hasConfiguredProxy) {
          return (
            <HelperTextItem>
              {t('Configure the HTTP proxy above to enable testing.')}
            </HelperTextItem>
          );
        }
        if (!hasRequiredValue(values.httpProxyTestUrl)) {
          return (
            <HelperTextItem>
              {t(
                'Your device is not enrolled yet. Enter a public internet URL to test general internet access through the proxy, not your Flight Control endpoint.',
              )}
            </HelperTextItem>
          );
        }
        return (
          <HelperTextItem>
            {t(
              'Your device is not enrolled yet. Test general internet access through the proxy, not your Flight Control endpoint.',
            )}
          </HelperTextItem>
        );
    }
  };

  return (
    <Stack hasGutter>
      <StackItem>
        <Title headingLevel="h1" size="2xl" className="fctl-cockpit-step-page-title">
          {t('Network services')}
        </Title>
      </StackItem>

      <StackItem>
        <Title headingLevel="h3" size="md" className="fctl-cockpit-step-subsection-title">
          {t('Configure NTP Servers')}
        </Title>
        <FormGroup fieldId="onsite-ntp-servers">
          <InputGroupHeading id="onsite-ntp-server-heading" isRequired>
            {t('NTP Server Hostname')}
          </InputGroupHeading>
          {values.ntpServerHostnames.map((hostname, index) => (
            <div key={`ntp-server-${index}`} className="fctl-cockpit-label-field-row">
              <FormGroup fieldId={`onsite-ntp-server-${index}`} className="fctl-cockpit-label-field-row__field">
                <TextInput
                  id={`onsite-ntp-server-${index}`}
                  aria-labelledby="onsite-ntp-server-heading"
                  required
                  value={hostname}
                  onChange={(_e, v) => updateNtpServerHostname(index, v)}
                  placeholder="pool.ntp.org"
                />
              </FormGroup>
              <Button
                className="fctl-cockpit-label-field-row__remove"
                variant="plain"
                aria-label={index === 0 ? t('Clear NTP server') : t('Remove NTP server')}
                onClick={() => removeNtpServer(index)}
              >
                <MinusCircleIcon />
              </Button>
            </div>
          ))}
          <Button
            variant="link"
            isInline
            icon={<PlusCircleIcon />}
            className={FCTL_LABEL_FIELD_ADD_ACTION_CLASS}
            onClick={addNtpServer}
          >
            {t('Add another NTP server')}
          </Button>
        </FormGroup>
      </StackItem>

      <StackItem>
        <Divider />
      </StackItem>

      <StackItem className="fctl-cockpit-network-step__http-proxy-section">
        <OptionalFeatureSwitch
          fieldId="onsite-http-proxy-enabled"
          headingId="onsite-http-proxy-enabled-heading"
          label={t('HTTP proxy')}
          isChecked={values.httpProxyEnabled}
          onChange={handleHttpProxySwitch}
        >
          <FormGroup fieldId="onsite-http-proxy">
            <div className="fctl-cockpit-proxy-grid">
            {values.proxyEntries.map((entry, index) => (
              <React.Fragment key={`proxy-entry-${index}`}>
                {index > 0 ? (
                  <Divider
                    className="fctl-cockpit-proxy-entry-divider"
                    style={{ ['--fctl-cockpit-proxy-entry-index' as string]: index }}
                  />
                ) : null}
                <div
                  className="fctl-cockpit-proxy-field-row"
                  style={{
                    ['--fctl-cockpit-proxy-entry-index' as string]: index,
                  }}
                >
                  <div className="fctl-cockpit-proxy-field-header-row__cell fctl-cockpit-proxy-field-row__cell--protocol">
                    <InputGroupHeading id={`onsite-proxy-protocol-heading-${index}`}>{t('Protocol')}</InputGroupHeading>
                  </div>
                  <div className="fctl-cockpit-proxy-field-header-row__cell fctl-cockpit-proxy-field-row__cell--hostname">
                    <InputGroupHeading id={`onsite-proxy-hostname-heading-${index}`} isRequired>
                      {t('Proxy Hostname')}
                    </InputGroupHeading>
                  </div>
                  <div className="fctl-cockpit-proxy-field-header-row__cell fctl-cockpit-proxy-field-row__cell--port">
                    <InputGroupHeading id={`onsite-proxy-port-heading-${index}`} isRequired>
                      {t('Port')}
                    </InputGroupHeading>
                  </div>
                  <div className="fctl-cockpit-proxy-field-header-row__cell fctl-cockpit-proxy-field-row__cell--username">
                    <InputGroupHeading id={`onsite-proxy-username-heading-${index}`} isRequired>
                      {t('Username')}
                    </InputGroupHeading>
                  </div>
                  <div className="fctl-cockpit-proxy-field-header-row__cell fctl-cockpit-proxy-field-row__cell--password">
                    <InputGroupHeading id={`onsite-proxy-password-heading-${index}`} isRequired>
                      {t('Password')}
                    </InputGroupHeading>
                  </div>
                  <div className="fctl-cockpit-proxy-field-header-row__remove-spacer" aria-hidden="true" />
                  <FormGroup
                    fieldId={`onsite-proxy-protocol-${index}`}
                    className="fctl-cockpit-proxy-field-row__cell fctl-cockpit-proxy-field-row__cell--protocol"
                  >
                    <Select
                      id={`onsite-proxy-protocol-${index}`}
                      isOpen={openProxyProtocolIndex === index}
                      selected={entry.protocol}
                      onSelect={(_event, value) =>
                        handleProxyProtocolSelect(index, _event, value as string | number | undefined)
                      }
                      onOpenChange={(isOpen) => setOpenProxyProtocolIndex(isOpen ? index : null)}
                      toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                        <MenuToggle
                          ref={toggleRef}
                          onClick={() => setOpenProxyProtocolIndex(openProxyProtocolIndex === index ? null : index)}
                          isExpanded={openProxyProtocolIndex === index}
                          style={{ width: '100%' }}
                          aria-labelledby={`onsite-proxy-protocol-heading-${index}`}
                        >
                          {getProxyProtocolLabel(entry.protocol, t)}
                        </MenuToggle>
                      )}
                    >
                      <SelectOption value="HTTP">{t('HTTP')}</SelectOption>
                      <SelectOption value="HTTPS">{t('HTTPS')}</SelectOption>
                      <SelectOption value="HTTP_AND_HTTPS">{t('HTTP and HTTPS')}</SelectOption>
                    </Select>
                  </FormGroup>
                  <FormGroup
                    fieldId={`onsite-proxy-hostname-${index}`}
                    className="fctl-cockpit-proxy-field-row__cell fctl-cockpit-proxy-field-row__cell--hostname"
                  >
                    <TextInput
                      id={`onsite-proxy-hostname-${index}`}
                      aria-labelledby={`onsite-proxy-hostname-heading-${index}`}
                      required
                      value={entry.hostname}
                      onChange={(_e, v) => updateProxyEntry(index, { hostname: v })}
                      placeholder={ipExamplePlaceholder}
                    />
                  </FormGroup>
                  <FormGroup
                    fieldId={`onsite-proxy-port-${index}`}
                    className="fctl-cockpit-proxy-field-row__cell fctl-cockpit-proxy-field-row__cell--port"
                  >
                    <TextInput
                      id={`onsite-proxy-port-${index}`}
                      aria-labelledby={`onsite-proxy-port-heading-${index}`}
                      required
                      value={entry.port}
                      onChange={(_e, v) => updateProxyEntry(index, { port: v })}
                      placeholder="8080"
                    />
                  </FormGroup>
                  <FormGroup
                    fieldId={`onsite-proxy-user-${index}`}
                    className="fctl-cockpit-proxy-field-row__cell fctl-cockpit-proxy-field-row__cell--username"
                  >
                    <TextInput
                      id={`onsite-proxy-user-${index}`}
                      aria-labelledby={`onsite-proxy-username-heading-${index}`}
                      required
                      value={entry.username}
                      onChange={(_e, v) => updateProxyEntry(index, { username: v })}
                    />
                  </FormGroup>
                  <FormGroup
                    fieldId={`onsite-proxy-pass-${index}`}
                    className="fctl-cockpit-proxy-field-row__cell fctl-cockpit-proxy-field-row__cell--password"
                  >
                    <TextInput
                      id={`onsite-proxy-pass-${index}`}
                      aria-labelledby={`onsite-proxy-password-heading-${index}`}
                      type="password"
                      required
                      value={entry.password}
                      onChange={(_e, v) => updateProxyEntry(index, { password: v })}
                    />
                  </FormGroup>
                  <Button
                    className="fctl-cockpit-proxy-field-row__remove"
                    variant="plain"
                    aria-label={index === 0 ? t('Clear proxy') : t('Remove proxy')}
                    onClick={() => removeProxyEntry(index)}
                  >
                    <MinusCircleIcon />
                  </Button>
                </div>
              </React.Fragment>
            ))}
          </div>
          <Button
            variant="link"
            isInline
            icon={<PlusCircleIcon />}
            className={FCTL_LABEL_FIELD_ADD_ACTION_CLASS}
            onClick={addProxyEntry}
          >
            {t('Add another proxy')}
          </Button>
          </FormGroup>
          <div className={`${FCTL_FORM_GROUP_FIELD_STACK_CLASS} fctl-cockpit-proxy-bypass`}>
            <FormGroup fieldId="onsite-proxy-bypass" isStack>
              <InputGroupHeading id="onsite-proxy-bypass-heading" isRequired>
                {t('Bypass')}
              </InputGroupHeading>
              <TextInput
                id="onsite-proxy-bypass"
                aria-labelledby="onsite-proxy-bypass-heading"
                required
                value={values.proxyBypass}
                onChange={(_e, v) =>
                  onChange({
                    proxyBypass: v,
                    ...resetHttpProxyReachabilityPatch(),
                  })
                }
                placeholder="localhost,127.0.0.1,::1"
              />
              <FormHelperText>
                <HelperText>
                  <HelperTextItem>
                    {t('Comma-separated list of hosts, domains or CIDRs that should bypass the proxy')}
                  </HelperTextItem>
                </HelperText>
              </FormHelperText>
            </FormGroup>

            <Divider />

            <FormGroup fieldId="onsite-http-proxy-test-url" isStack>
              <InputGroupHeading id="onsite-http-proxy-test-url-heading">{t('Internet test URL')}</InputGroupHeading>
              <InputGroup className="fctl-cockpit-ipv4-address-input-group">
                <InputGroupItem isFill>
                  <TextInput
                    id="onsite-http-proxy-test-url"
                    aria-labelledby="onsite-http-proxy-test-url-heading"
                    value={values.httpProxyTestUrl}
                    onChange={handleHttpProxyTestUrlChange}
                    placeholder="https://www.redhat.com"
                    validated={getHttpProxyReachabilityValidated(values.httpProxyReachability)}
                  />
                </InputGroupItem>
                <InputGroupItem>
                  <Button variant="secondary" onClick={handleTestHttpProxy} isDisabled={!canTestHttpProxy}>
                    {t('Test')}
                  </Button>
                </InputGroupItem>
              </InputGroup>
              <FormHelperText>
                <HelperText>{renderHttpProxyHelperText(values.httpProxyReachability)}</HelperText>
              </FormHelperText>
            </FormGroup>
          </div>
        </OptionalFeatureSwitch>
      </StackItem>
    </Stack>
  );
};

export default CockpitOnsiteSetupNetworkServicesStep;
