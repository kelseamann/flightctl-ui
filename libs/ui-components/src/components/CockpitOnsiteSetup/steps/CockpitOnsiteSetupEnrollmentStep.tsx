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
  Radio,
  Select,
  SelectOption,
  Stack,
  StackItem,
  TextInput,
  Title,
} from '@patternfly/react-core';
import { CheckIcon } from '@patternfly/react-icons/dist/js/icons/check-icon';
import { ExclamationCircleIcon } from '@patternfly/react-icons/dist/js/icons/exclamation-circle-icon';

import { useTranslation } from '../../../hooks/useTranslation';
import { useAppLinks } from '../../../hooks/useAppLinks';
import InputGroupHeading from '../../common/InputGroupHeading';
import LearnMoreLink from '../../common/LearnMoreLink';
import { FCTL_FORM_GROUP_FIELD_ACTION_CLASS, FCTL_FORM_GROUP_FIELD_STACK_CLASS } from '../../common/fctlFormGroupField';
import { FIGMA_EXISTING_ENROLLMENT_CREDENTIALS } from '../cockpitOnsiteSetupConstants';
import {
  getNextServiceEndpointReachabilityState,
  getServiceEndpointReachabilityValidated,
} from '../cockpitOnsiteSetupCredentialReachability';
import type { AuthenticationMethod, EnrollmentCredentialsSource, ServiceEndpointReachabilityState } from '../types';
import type { CockpitOnsiteSetupStepProps } from './CockpitOnsiteSetupStepProps';

const hasRequiredValue = (value: string): boolean => value.trim().length > 0;

const CockpitOnsiteSetupEnrollmentStep = ({ values, onChange }: CockpitOnsiteSetupStepProps) => {
  const { t } = useTranslation();
  const tokenDocLink = useAppLinks('addNewDevice');
  const [isCredentialsOpen, setIsCredentialsOpen] = React.useState(false);

  const useExistingCredential = values.enrollmentCredentialsSource === 'existing';
  const useNewCredential = values.enrollmentCredentialsSource === 'new';
  const isTokenAuth = values.authenticationMethod === 'token';
  const isUsernamePasswordAuth = values.authenticationMethod === 'username_password';
  const isServerReadOnly = useExistingCredential && values.serviceEndpointFromCredential;

  const hasNewCredentialAuth =
    (isTokenAuth && hasRequiredValue(values.flightControlToken)) ||
    (isUsernamePasswordAuth &&
      hasRequiredValue(values.flightControlUsername) &&
      hasRequiredValue(values.flightControlPassword));

  const hasCredentials =
    (useExistingCredential && hasRequiredValue(values.existingCredentialId)) ||
    (useNewCredential && hasNewCredentialAuth);

  const canTestCredentials = hasCredentials && hasRequiredValue(values.serviceEndpoint);

  const selectedCredentialLabel = React.useMemo(
    () =>
      FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.find((option) => option.value === values.existingCredentialId)?.label ??
      values.existingCredentialId,
    [values.existingCredentialId],
  );

  const resetReachabilityPatch = () =>
    values.serviceEndpointReachability !== 'idle' ? { serviceEndpointReachability: 'idle' as const } : {};

  const handleCredentialSourceChange = (source: EnrollmentCredentialsSource) => {
    if (source === 'existing') {
      const selectedCredential = FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.find(
        (option) => option.value === values.existingCredentialId,
      );
      onChange({
        enrollmentCredentialsSource: 'existing',
        authenticationMethod: '',
        flightControlToken: '',
        flightControlUsername: '',
        flightControlPassword: '',
        serviceEndpointReachability: 'idle',
        ...(selectedCredential
          ? {
              serviceEndpoint: selectedCredential.server,
              serviceEndpointFromCredential: true,
            }
          : { serviceEndpoint: '', serviceEndpointFromCredential: false }),
      });
      return;
    }
    onChange({
      enrollmentCredentialsSource: 'new',
      existingCredentialId: '',
      serviceEndpoint: '',
      serviceEndpointFromCredential: false,
      serviceEndpointReachability: 'idle',
      authenticationMethod: '',
      flightControlToken: '',
      flightControlUsername: '',
      flightControlPassword: '',
    });
  };

  const handleCredentialSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
    if (value === undefined) {
      return;
    }
    const credential = FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.find((option) => option.value === value);
    onChange({
      enrollmentCredentialsSource: 'existing',
      existingCredentialId: value as string,
      serviceEndpoint: credential?.server ?? '',
      serviceEndpointFromCredential: true,
      serviceEndpointReachability: 'idle',
      authenticationMethod: '',
      flightControlToken: '',
      flightControlUsername: '',
      flightControlPassword: '',
    });
    setIsCredentialsOpen(false);
  };

  const handleUseDifferentServer = () => {
    onChange({
      serviceEndpoint: '',
      serviceEndpointFromCredential: false,
      serviceEndpointReachability: 'idle',
    });
  };

  const handleServiceEndpointChange = (_event: React.FormEvent<HTMLInputElement>, endpoint: string) => {
    onChange({
      serviceEndpoint: endpoint,
      serviceEndpointFromCredential: false,
      ...resetReachabilityPatch(),
    });
  };

  const handleTestCredentials = () => {
    onChange({
      serviceEndpointReachability: getNextServiceEndpointReachabilityState(values.serviceEndpointReachability),
    });
  };

  const renderServiceEndpointHelperText = (state: ServiceEndpointReachabilityState) => {
    switch (state) {
      case 'success':
        return (
          <HelperTextItem variant="success" icon={<CheckIcon aria-hidden />}>
            {t('Credentials can reach this endpoint.')}
          </HelperTextItem>
        );
      case 'authFailed':
        return (
          <HelperTextItem variant="error" icon={<ExclamationCircleIcon aria-hidden />}>
            {t('Credentials were rejected. Verify the token or username and password.')}
          </HelperTextItem>
        );
      case 'unreachable':
        return (
          <HelperTextItem variant="error" icon={<ExclamationCircleIcon aria-hidden />}>
            {t('Unable to reach this endpoint. Check the server URL and network settings.')}
          </HelperTextItem>
        );
      default:
        if (!hasCredentials) {
          return (
            <HelperTextItem>{t('Enter credentials above to enable testing against this endpoint.')}</HelperTextItem>
          );
        }
        return (
          <HelperTextItem>
            {isServerReadOnly
              ? t('Auto-detected from the selected credential. Test credentials to confirm reachability.')
              : t('Enter the Flight Control server URL, then test credentials.')}
          </HelperTextItem>
        );
    }
  };

  const serviceEndpointFieldId = useExistingCredential
    ? 'onsite-existing-flight-control-server'
    : 'onsite-new-flight-control-server';
  const serviceEndpointHeadingId = useExistingCredential
    ? 'onsite-existing-flight-control-server-heading'
    : 'onsite-new-flight-control-server-heading';

  return (
    <Stack hasGutter>
      <StackItem>
        <Title headingLevel="h1" size="2xl" className="fctl-cockpit-step-page-title">
          {t('Red Hat Edge Manager Enrollment')}
        </Title>
      </StackItem>

      <StackItem>
        <div className={FCTL_FORM_GROUP_FIELD_STACK_CLASS}>
          <InputGroupHeading id="onsite-enrollment-credentials-heading">{t('Credentials')}</InputGroupHeading>
          <div
            className="fctl-radio-choice-card__options"
            role="radiogroup"
            aria-labelledby="onsite-enrollment-credentials-heading"
          >
            <Radio
              id="enrollment-use-existing"
              name="enrollment-credential-source"
              label={t('Use existing')}
              isChecked={useExistingCredential}
              onChange={() => handleCredentialSourceChange('existing')}
            />
            {useExistingCredential && (
              <div className="fctl-radio-revealed-fields" aria-labelledby="enrollment-use-existing">
                <FormGroup fieldId="onsite-existing-credentials" isStack>
                  <InputGroupHeading id="onsite-existing-credentials-heading">
                    {t('Available existing credentials')}
                  </InputGroupHeading>
                  <Select
                    id="onsite-existing-credentials"
                    isOpen={isCredentialsOpen}
                    selected={values.existingCredentialId || undefined}
                    onSelect={handleCredentialSelect}
                    onOpenChange={setIsCredentialsOpen}
                    toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                      <MenuToggle
                        ref={toggleRef}
                        onClick={() => setIsCredentialsOpen(!isCredentialsOpen)}
                        isExpanded={isCredentialsOpen}
                        style={{ width: '100%' }}
                        aria-labelledby="onsite-existing-credentials-heading"
                      >
                        {values.existingCredentialId ? selectedCredentialLabel : t('No credential')}
                      </MenuToggle>
                    )}
                  >
                    {FIGMA_EXISTING_ENROLLMENT_CREDENTIALS.map((option) => (
                      <SelectOption key={option.value} value={option.value}>
                        {option.label}
                      </SelectOption>
                    ))}
                  </Select>
                </FormGroup>
              </div>
            )}
            <Radio
              id="enrollment-add-new-credential"
              name="enrollment-credential-source"
              label={t('Add a new credential')}
              isChecked={useNewCredential}
              onChange={() => handleCredentialSourceChange('new')}
            />
            {useNewCredential && (
              <div className="fctl-radio-revealed-fields" aria-labelledby="enrollment-add-new-credential">
                <InputGroupHeading id="onsite-enrollment-method-heading">{t('Enrollment method')}</InputGroupHeading>
                <div
                  className="fctl-radio-choice-card__options"
                  role="radiogroup"
                  aria-labelledby="onsite-enrollment-method-heading"
                >
                  <Radio
                    id="enrollment-auth-token"
                    name="enrollment-auth-method"
                    label={t('Token')}
                    isChecked={isTokenAuth}
                    onChange={() =>
                      onChange({
                        authenticationMethod: 'token' as AuthenticationMethod,
                        ...resetReachabilityPatch(),
                      })
                    }
                  />
                  {isTokenAuth && (
                    <div className="fctl-radio-revealed-fields" aria-labelledby="enrollment-auth-token">
                      <FormGroup fieldId="onsite-fc-token" isStack>
                        <InputGroupHeading id="onsite-fc-token-heading" isRequired>
                          {t('Token')}
                        </InputGroupHeading>
                        <TextInput
                          id="onsite-fc-token"
                          aria-labelledby="onsite-fc-token-heading"
                          required
                          value={values.flightControlToken}
                          onChange={(_e, v) =>
                            onChange({
                              flightControlToken: v,
                              ...resetReachabilityPatch(),
                            })
                          }
                          placeholder={t('Paste your authentication token')}
                        />
                        <span className={FCTL_FORM_GROUP_FIELD_ACTION_CLASS}>
                          <LearnMoreLink link={tokenDocLink} text={t('Where can I get my token?')} />
                        </span>
                      </FormGroup>
                    </div>
                  )}
                  <Radio
                    id="enrollment-auth-username-password"
                    name="enrollment-auth-method"
                    label={t('Username and password')}
                    isChecked={isUsernamePasswordAuth}
                    onChange={() =>
                      onChange({
                        authenticationMethod: 'username_password' as AuthenticationMethod,
                        ...resetReachabilityPatch(),
                      })
                    }
                  />
                  {isUsernamePasswordAuth && (
                    <div className="fctl-radio-revealed-fields" aria-labelledby="enrollment-auth-username-password">
                      <FormGroup fieldId="onsite-fc-username" isStack>
                        <InputGroupHeading id="onsite-fc-username-heading" isRequired>
                          {t('Username')}
                        </InputGroupHeading>
                        <TextInput
                          id="onsite-fc-username"
                          aria-labelledby="onsite-fc-username-heading"
                          required
                          value={values.flightControlUsername}
                          onChange={(_e, v) =>
                            onChange({
                              flightControlUsername: v,
                              ...resetReachabilityPatch(),
                            })
                          }
                          placeholder={t('Your Flight Control username')}
                        />
                      </FormGroup>
                      <FormGroup fieldId="onsite-fc-password" isStack>
                        <InputGroupHeading id="onsite-fc-password-heading" isRequired>
                          {t('Password')}
                        </InputGroupHeading>
                        <TextInput
                          id="onsite-fc-password"
                          aria-labelledby="onsite-fc-password-heading"
                          type="password"
                          required
                          value={values.flightControlPassword}
                          onChange={(_e, v) =>
                            onChange({
                              flightControlPassword: v,
                              ...resetReachabilityPatch(),
                            })
                          }
                          placeholder={t('Your Flight Control password')}
                        />
                      </FormGroup>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <Divider />

          <FormGroup fieldId={serviceEndpointFieldId} isStack>
            <InputGroupHeading id={serviceEndpointHeadingId} isRequired>
              {t('Flight Control server')}
            </InputGroupHeading>
            <InputGroup className="fctl-cockpit-ipv4-address-input-group">
              <InputGroupItem isFill>
                <TextInput
                  id={serviceEndpointFieldId}
                  aria-labelledby={serviceEndpointHeadingId}
                  required
                  readOnly={isServerReadOnly}
                  value={values.serviceEndpoint}
                  onChange={handleServiceEndpointChange}
                  placeholder={t('https://flightctl.example.com')}
                  validated={getServiceEndpointReachabilityValidated(values.serviceEndpointReachability)}
                />
              </InputGroupItem>
              <InputGroupItem>
                <Button variant="secondary" onClick={handleTestCredentials} isDisabled={!canTestCredentials}>
                  {t('Test')}
                </Button>
              </InputGroupItem>
            </InputGroup>
            <FormHelperText>
              <HelperText>{renderServiceEndpointHelperText(values.serviceEndpointReachability)}</HelperText>
            </FormHelperText>
            {isServerReadOnly && (
              <span className={FCTL_FORM_GROUP_FIELD_ACTION_CLASS}>
                <Button variant="link" isInline onClick={handleUseDifferentServer}>
                  {t('Use a different server')}
                </Button>
              </span>
            )}
          </FormGroup>
        </div>
      </StackItem>
    </Stack>
  );
};

export default CockpitOnsiteSetupEnrollmentStep;
