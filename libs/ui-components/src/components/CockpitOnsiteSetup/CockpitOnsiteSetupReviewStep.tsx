import * as React from 'react';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Flex,
  FlexItem,
  Label,
  Stack,
  StackItem,
  Title,
  useWizardContext,
} from '@patternfly/react-core';

import { useTranslation } from '../../hooks/useTranslation';
import { isDevMockApi } from '../../utils/devMock';
import { FCTL_FORM_GROUP_FIELD_STACK_CLASS } from '../common/fctlFormGroupField';
import {
  CockpitOnsiteSetupReviewItem,
  CockpitOnsiteSetupReviewSection,
  buildCockpitOnsiteSetupReviewSections,
} from './cockpitOnsiteSetupReview';
import { CockpitOnsiteSetupValues } from './types';

type CockpitOnsiteSetupReviewStepProps = {
  values: CockpitOnsiteSetupValues;
};

const CockpitOnsiteSetupReviewField = ({
  item,
  isTesting,
  onTestConnection,
  testConnectionLabel,
  availableLabel,
}: {
  item: CockpitOnsiteSetupReviewItem;
  isTesting: boolean;
  onTestConnection: (itemId: string) => void;
  testConnectionLabel: string;
  availableLabel: string;
}) => (
  <DescriptionListGroup>
    <DescriptionListTerm>{item.label}</DescriptionListTerm>
    <DescriptionListDescription>
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        justifyContent={{ default: 'justifyContentSpaceBetween' }}
        flexWrap={{ default: 'wrap' }}
        gap={{ default: 'gapSm' }}
      >
        <FlexItem style={{ minWidth: 0, wordBreak: 'break-word' }}>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} flexWrap={{ default: 'wrap' }}>
            <FlexItem>{item.value}</FlexItem>
            {item.availabilityVerified ? (
              <FlexItem>
                <Label color="green">{availableLabel}</Label>
              </FlexItem>
            ) : null}
          </Flex>
        </FlexItem>
        {item.testable && (
          <FlexItem flex={{ default: 'flexNone' }}>
            <Button
              variant="link"
              isInline
              isLoading={isTesting}
              isDisabled={isTesting}
              onClick={() => onTestConnection(item.id)}
            >
              {testConnectionLabel}
            </Button>
          </FlexItem>
        )}
      </Flex>
    </DescriptionListDescription>
  </DescriptionListGroup>
);

const CockpitOnsiteSetupReviewSectionCard = ({
  section,
  testingItemId,
  onTestConnection,
  onEdit,
  testConnectionLabel,
  availableLabel,
  editLabel,
}: {
  section: CockpitOnsiteSetupReviewSection;
  testingItemId: string | null;
  onTestConnection: (itemId: string) => void;
  onEdit: (stepId: CockpitOnsiteSetupReviewSection['id']) => void;
  testConnectionLabel: string;
  availableLabel: string;
  editLabel: string;
}) => (
  <Card className="fctl-cockpit-review-card" isCompact>
    <CardHeader className="fctl-cockpit-review-card__header">
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        justifyContent={{ default: 'justifyContentSpaceBetween' }}
        flexWrap={{ default: 'nowrap' }}
        gap={{ default: 'gapMd' }}
        style={{ width: '100%' }}
      >
        <FlexItem style={{ minWidth: 0 }}>
          <CardTitle component="h3">{section.title}</CardTitle>
        </FlexItem>
        <FlexItem flex={{ default: 'flexNone' }}>
          <Button variant="link" isInline onClick={() => onEdit(section.id)}>
            {editLabel}
          </Button>
        </FlexItem>
      </Flex>
    </CardHeader>
    <CardBody>
      <DescriptionList isHorizontal isCompact>
        {section.items.map((item) => (
          <CockpitOnsiteSetupReviewField
            key={item.id}
            item={item}
            isTesting={testingItemId === item.id}
            onTestConnection={onTestConnection}
            testConnectionLabel={testConnectionLabel}
            availableLabel={availableLabel}
          />
        ))}
      </DescriptionList>
    </CardBody>
  </Card>
);

const CockpitOnsiteSetupReviewStep = ({ values }: CockpitOnsiteSetupReviewStepProps) => {
  const { t } = useTranslation();
  const { goToStepById } = useWizardContext();
  const [testingItemId, setTestingItemId] = React.useState<string | null>(null);
  const sections = React.useMemo(() => buildCockpitOnsiteSetupReviewSections(values, t), [t, values]);

  const handleTestConnection = React.useCallback((itemId: string) => {
    setTestingItemId(itemId);
    const delay = isDevMockApi() ? 800 : 1200;
    window.setTimeout(() => {
      setTestingItemId((current) => (current === itemId ? null : current));
    }, delay);
  }, []);

  const handleEditSection = React.useCallback(
    (stepId: CockpitOnsiteSetupReviewSection['id']) => {
      goToStepById(stepId);
    },
    [goToStepById],
  );

  return (
    <Stack hasGutter>
      <StackItem>
        <Title headingLevel="h1" size="2xl" className="fctl-cockpit-step-page-title">
          {t('Apply and enroll')}
        </Title>
        <Alert
          isInline
          variant="warning"
          title={t('Apply and enroll will disconnect you from this service')}
          className="fctl-cockpit-review-apply-warning"
        >
          {t(
            'Connection cannot be guaranteed after you continue. If something goes wrong, you will need to restart onboarding from the beginning. If enrollment succeeds, you will see a new enrollment request in your Flight Control UI for this device.',
          )}
        </Alert>
      </StackItem>
      <StackItem>
        <div className={FCTL_FORM_GROUP_FIELD_STACK_CLASS}>
          {sections.map((section) => (
            <CockpitOnsiteSetupReviewSectionCard
              key={section.id}
              section={section}
              testingItemId={testingItemId}
              onTestConnection={handleTestConnection}
              onEdit={handleEditSection}
              testConnectionLabel={t('Test connection')}
              availableLabel={t('Available')}
              editLabel={t('Edit')}
            />
          ))}
        </div>
      </StackItem>
    </Stack>
  );
};

export default CockpitOnsiteSetupReviewStep;
