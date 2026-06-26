import * as React from 'react';
import { Card, CardBody, Switch } from '@patternfly/react-core';

import InputGroupHeading from '../common/InputGroupHeading';

type OptionalFeatureSwitchProps = {
  fieldId: string;
  headingId: string;
  label: React.ReactNode;
  isChecked: boolean;
  isDisabled?: boolean;
  onChange: (checked: boolean) => void;
  children?: React.ReactNode;
};

/** On/off gate for optional wizard sections. Off by default; children render only when on. */
const OptionalFeatureSwitch = ({
  fieldId,
  headingId,
  label,
  isChecked,
  isDisabled = false,
  onChange,
  children,
}: OptionalFeatureSwitchProps) => (
  <Card
    className={`fctl-optional-feature-switch${isChecked ? ' fctl-optional-feature-switch--expanded' : ''}`}
    isCompact
  >
    <CardBody>
      <div className="fctl-optional-feature-switch__header">
        <InputGroupHeading id={headingId}>{label}</InputGroupHeading>
        <Switch
          id={fieldId}
          aria-labelledby={headingId}
          isChecked={isChecked}
          isDisabled={isDisabled}
          onChange={(_event, checked) => onChange(checked)}
        />
      </div>
      {isChecked && children ? <div className="fctl-optional-feature-switch__content">{children}</div> : null}
    </CardBody>
  </Card>
);

export default OptionalFeatureSwitch;
