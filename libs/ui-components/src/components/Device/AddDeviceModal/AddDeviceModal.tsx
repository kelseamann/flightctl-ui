import * as React from 'react';
import {
  Button,
  List,
  ListComponent,
  ListItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  OrderType,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { useTranslation } from '../../../hooks/useTranslation';
import LearnMoreLink from '../../common/LearnMoreLink';
import { useAppLinks } from '../../../hooks/useAppLinks';
import { useUxBranch } from '../../../hooks/useUxBranch';

const AddDeviceModal = ({ onClose }: { onClose: VoidFunction }) => {
  const { t } = useTranslation();
  const { isFirstBootCustomizationBranch } = useUxBranch();
  const addNewDevicesLink = useAppLinks('addNewDevice');
  const tokenDocLink = useAppLinks('addNewDevice');

  const legacySteps = [
    t('Request an enrollment certificate for your device'),
    t('Build a bootc OS image'),
    t('Create, sign and publish a bootable OS disk image'),
    t('Boot your device into the OS disk image'),
  ];

  const firstBootSteps: React.ReactNode[] = [
    <>
      {t(
        'Request an enrollment certificate for your device. Instructions for finding your token in Flight Control are coming soon.',
      )}
      <div className="pf-v6-u-mt-sm">
        <LearnMoreLink link={tokenDocLink} text={t('Where can I get my token?')} />
      </div>
    </>,
    t('Boot your device into the OS disk image'),
    <>
      {t(
        "If this is the device's first boot, open Cockpit on the device from a browser on your phone or laptop.",
      )}
      <div className="pf-v6-u-mt-sm">
        <strong>{t('Cockpit on the device')}</strong>
        <div className="pf-v6-u-mt-sm pf-v6-u-font-family-monospace pf-v6-u-color-200">
          https://&lt;device-host&gt;/cockpit
        </div>
      </div>
      <div className="pf-v6-u-mt-sm pf-v6-u-color-200">
        {t('Ensure you have network access to Cockpit on the device before starting onboarding.')}
      </div>
    </>,
    t('Complete onsite onboarding in Cockpit using your enrollment token'),
    t(
      'After Apply and enroll, expect an enrollment request under Devices pending approval in Flight Control.',
    ),
  ];

  const steps = isFirstBootCustomizationBranch ? firstBootSteps : legacySteps;

  return (
    <Modal variant="small" onClose={onClose} isOpen>
      <ModalHeader title={t('Add devices')} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>{t('You can add devices following these steps:')}</StackItem>
          <StackItem>
            <List component={ListComponent.ol} type={OrderType.number}>
              {steps.map((step, index) => (
                <ListItem key={index}>{step}</ListItem>
              ))}
            </List>
          </StackItem>
          <StackItem>
            <LearnMoreLink link={addNewDevicesLink} text={t('Learn more about adding devices')} />
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button variant="primary" isInline onClick={onClose}>
          {t('Close')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default AddDeviceModal;
