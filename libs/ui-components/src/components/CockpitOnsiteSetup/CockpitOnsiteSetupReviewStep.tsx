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
import { CheckCircleIcon } from '@patternfly/react-icons/dist/js/icons/check-circle-icon';
import { TimesCircleIcon } from '@patternfly/react-icons/dist/js/icons/times-circle-icon';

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

type TestResultState = 'idle' | 'testing' | 'passed' | 'failed';

const getEffectiveTestState = (
  item: CockpitOnsiteSetupReviewItem,
  reviewTestState: TestResultState,
): TestResultState => {
  if (reviewTestState === 'testing' || reviewTestState === 'passed' || reviewTestState === 'failed') {
    return reviewTestState;
  }
  return item.stepTestResult ?? 'idle';
};

const CockpitOnsiteSetupReviewField = ({
  item,
  testState,
  onTestConnection,
  testConnectionLabel,
  passedLabel,
  failedLabel,
}: {
  item: CockpitOnsiteSetupReviewItem;
  testState: TestResultState;
  onTestConnection: (itemId: string) => void;
  testConnectionLabel: string;
  passedLabel: string;
  failedLabel: string;
}) => {
  const effectiveTestState = getEffectiveTestState(item, testState);
  const showTestButton = item.testable && !item.stepTestResult && effectiveTestState === 'idle';

  return (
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
            {effectiveTestState === 'passed' && (
              <FlexItem>
                <Label color="green" icon={<CheckCircleIcon />}>
                  {passedLabel}
                </Label>
              </FlexItem>
            )}
            {effectiveTestState === 'failed' && (
              <FlexItem>
                <Label color="red" icon={<TimesCircleIcon />}>
                  {failedLabel}
                </Label>
              </FlexItem>
            )}
          </Flex>
        </FlexItem>
        {showTestButton && (
          <FlexItem flex={{ default: 'flexNone' }}>
            <Button
              variant="link"
              isInline
              isLoading={testState === 'testing'}
              isDisabled={testState === 'testing'}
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
};

const CockpitOnsiteSetupReviewSectionCard = ({
  section,
  testResults,
  onTestConnection,
  onEdit,
  testConnectionLabel,
  passedLabel,
  failedLabel,
  editLabel,
}: {
  section: CockpitOnsiteSetupReviewSection;
  testResults: Record<string, TestResultState>;
  onTestConnection: (itemId: string) => void;
  onEdit: (stepId: CockpitOnsiteSetupReviewSection['id']) => void;
  testConnectionLabel: string;
  passedLabel: string;
  failedLabel: string;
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
            testState={testResults[item.id] ?? 'idle'}
            onTestConnection={onTestConnection}
            testConnectionLabel={testConnectionLabel}
            passedLabel={passedLabel}
            failedLabel={failedLabel}
          />
        ))}
      </DescriptionList>
    </CardBody>
  </Card>
);

const CockpitOnsiteSetupReviewStep = ({ values }: CockpitOnsiteSetupReviewStepProps) => {
  const { t } = useTranslation();
  const { goToStepById } = useWizardContext();
  const [testResults, setTestResults] = React.useState<Record<string, TestResultState>>({});
  const testCountRef = React.useRef<Record<string, number>>({});
  const sections = React.useMemo(() => buildCockpitOnsiteSetupReviewSections(values, t), [t, values]);

  const handleTestConnection = React.useCallback((itemId: string) => {
    setTestResults((prev) => ({ ...prev, [itemId]: 'testing' }));
    const delay = isDevMockApi() ? 800 : 1200;
    window.setTimeout(() => {
      const count = (testCountRef.current[itemId] ?? 0) + 1;
      testCountRef.current[itemId] = count;
      const result: TestResultState = count % 3 === 2 ? 'failed' : 'passed';
      setTestResults((prev) => (prev[itemId] === 'testing' ? { ...prev, [itemId]: result } : prev));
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
            'Connection cannot be guaranteed after you continue. If something goes wrong, you will need to restart onboarding from the beginning. If enrollment succeeds, you can expect an enrollment request to appear under Devices pending approval in Flight Control.',
          )}
        </Alert>
      </StackItem>
      <StackItem>
        <div className={FCTL_FORM_GROUP_FIELD_STACK_CLASS}>
          {sections.map((section) => (
            <CockpitOnsiteSetupReviewSectionCard
              key={section.id}
              section={section}
              testResults={testResults}
              onTestConnection={handleTestConnection}
              onEdit={handleEditSection}
              testConnectionLabel={t('Test connection')}
              passedLabel={t('Passed')}
              failedLabel={t('Failed')}
              editLabel={t('Edit')}
            />
          ))}
        </div>
      </StackItem>
    </Stack>
  );
};

export default CockpitOnsiteSetupReviewStep;
