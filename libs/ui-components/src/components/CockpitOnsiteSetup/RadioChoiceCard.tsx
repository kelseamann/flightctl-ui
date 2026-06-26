import * as React from 'react';
import { Card, CardBody } from '@patternfly/react-core';

import InputGroupHeading from '../common/InputGroupHeading';

type RadioChoiceCardProps = {
  headingId: string;
  label: React.ReactNode;
  children: React.ReactNode;
};

/** Bordered card for a required radio choice group; revealed fields sit inline below each option. */
const RadioChoiceCard = ({ headingId, label, children }: RadioChoiceCardProps) => (
  <Card className="fctl-radio-choice-card" isCompact>
    <CardBody>
      <div className="fctl-radio-choice-card__body">
        <InputGroupHeading id={headingId}>{label}</InputGroupHeading>
        <div className="fctl-radio-choice-card__options" role="radiogroup" aria-labelledby={headingId}>
          {children}
        </div>
      </div>
    </CardBody>
  </Card>
);

export default RadioChoiceCard;
