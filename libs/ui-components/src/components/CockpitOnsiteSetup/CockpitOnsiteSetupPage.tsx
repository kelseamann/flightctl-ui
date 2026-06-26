import * as React from 'react';
import { Bullseye, Spinner } from '@patternfly/react-core';
import { Navigate } from 'react-router-dom';

import { CockpitInterfaceShell } from '../CockpitShell';
import { UX_BRANCH_EDM_3710, UX_BRANCH_PARAM, useUxBranch } from '../../hooks/useUxBranch';
import CockpitOnsiteSetupWizard from './CockpitOnsiteSetupWizard';
import { getDevicesPendingApprovalUrl, returnToDevicesPendingApproval } from './cockpitOnsiteSetupReturn';

import './CockpitOnsiteSetupPage.css';

const getDevicesUrl = (): string => {
  const params = new URLSearchParams({ [UX_BRANCH_PARAM]: UX_BRANCH_EDM_3710 });
  return `/devicemanagement/devices?${params.toString()}`;
};

const CockpitOnsiteSetupPage = () => {
  const { isFirstBootCustomizationBranch } = useUxBranch();
  const [dismissed, setDismissed] = React.useState(false);

  const handleDismiss = React.useCallback(() => {
    setDismissed(true);
  }, []);

  const handleEnrollmentSuccess = React.useCallback(() => {
    returnToDevicesPendingApproval(getDevicesPendingApprovalUrl(), handleDismiss);
  }, [handleDismiss]);

  if (!isFirstBootCustomizationBranch) {
    return <Navigate to={getDevicesUrl()} replace />;
  }

  if (dismissed) {
    return <Navigate to={getDevicesUrl()} replace />;
  }

  return (
    <CockpitInterfaceShell pageClassName="fctl-cockpit-onsite-setup-page">
      <CockpitOnsiteSetupWizard onCancel={handleDismiss} onEnrollmentSuccess={handleEnrollmentSuccess} />
    </CockpitInterfaceShell>
  );
};

const CockpitOnsiteSetupPageWithSuspense = () => (
  <React.Suspense
    fallback={
      <Bullseye>
        <Spinner />
      </Bullseye>
    }
  >
    <CockpitOnsiteSetupPage />
  </React.Suspense>
);

export default CockpitOnsiteSetupPageWithSuspense;
