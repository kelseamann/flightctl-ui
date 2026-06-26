import * as React from 'react';
import { Button, Divider, FormGroup, Radio, Stack, StackItem, TextInput, Title } from '@patternfly/react-core';
import AddCircleOIcon from '@patternfly/react-icons/dist/js/icons/add-circle-o-icon';
import MinusCircleIcon from '@patternfly/react-icons/dist/js/icons/minus-circle-icon';

import { useTranslation } from '../../../hooks/useTranslation';
import InputGroupHeading from '../../common/InputGroupHeading';
import { FCTL_FORM_GROUP_FIELD_STACK_CLASS, FCTL_LABEL_FIELD_ADD_ACTION_CLASS } from '../../common/fctlFormGroupField';
import type { AliasMode, LabelKeyValue, LabelMapping } from '../types';
import type { CockpitOnsiteSetupStepProps } from './CockpitOnsiteSetupStepProps';

const updateKeyValueRow = (
  rows: LabelKeyValue[],
  index: number,
  field: keyof LabelKeyValue,
  value: string,
): LabelKeyValue[] => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row));

const updateMappingRow = (
  rows: LabelMapping[],
  index: number,
  field: keyof LabelMapping,
  value: string,
): LabelMapping[] => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row));

const CockpitOnsiteSetupLabelsStep = ({ values, onChange }: CockpitOnsiteSetupStepProps) => {
  const { t } = useTranslation();
  const needsCustomAliasField = values.aliasMode === 'custom';

  const handleAliasModeChange = (aliasMode: AliasMode) => {
    onChange({ aliasMode });
  };

  const updateCustomLabel = (index: number, field: keyof LabelKeyValue, value: string) => {
    onChange({ customLabels: updateKeyValueRow(values.customLabels, index, field, value) });
  };

  const updateMapping = (index: number, field: keyof LabelMapping, value: string) => {
    onChange({ labelMappings: updateMappingRow(values.labelMappings, index, field, value) });
  };

  const addCustomLabel = () => {
    onChange({ customLabels: [...values.customLabels, { key: '', value: '' }] });
  };

  const removeCustomLabel = (index: number) => {
    if (index === 0) {
      onChange({
        customLabels: values.customLabels.map((row, i) => (i === 0 ? { key: '', value: '' } : row)),
      });
      return;
    }
    onChange({ customLabels: values.customLabels.filter((_, i) => i !== index) });
  };

  const addMapping = () => {
    onChange({ labelMappings: [...values.labelMappings, { key: '', systemInfoField: '' }] });
  };

  const removeMapping = (index: number) => {
    if (index === 0) {
      onChange({
        labelMappings: values.labelMappings.map((row, i) => (i === 0 ? { key: '', systemInfoField: '' } : row)),
      });
      return;
    }
    onChange({ labelMappings: values.labelMappings.filter((_, i) => i !== index) });
  };

  return (
    <Stack hasGutter>
      <StackItem>
        <Title headingLevel="h1" size="2xl" className="fctl-cockpit-step-page-title">
          {t('Device labels')}
        </Title>
      </StackItem>

      <StackItem>
        <Title headingLevel="h3" size="md" className="fctl-cockpit-step-section-title">
          {t('Hostname and Alias')}
        </Title>
        <div className={`${FCTL_FORM_GROUP_FIELD_STACK_CLASS} pf-v6-u-mt-md`}>
          <FormGroup fieldId="onsite-labels-hostname" isStack>
            <InputGroupHeading id="onsite-labels-hostname-heading" isRequired>
              {t('Hostname')}
            </InputGroupHeading>
            <TextInput
              id="onsite-labels-hostname"
              aria-labelledby="onsite-labels-hostname-heading"
              required
              value={values.hostname}
              onChange={(_e, v) => onChange({ hostname: v })}
              placeholder="example-endpoint-123"
            />
          </FormGroup>
          <InputGroupHeading id="onsite-labels-alias-heading">{t('Alias')}</InputGroupHeading>
          <div
            className="fctl-radio-choice-card__options"
            role="radiogroup"
            aria-labelledby="onsite-labels-alias-heading"
          >
            <Radio
              id="alias-use-hostname"
              name="alias-mode"
              label={t('Use hostname as alias')}
              isChecked={values.aliasMode === 'hostname'}
              onChange={() => handleAliasModeChange('hostname')}
            />
            <Radio
              id="alias-custom"
              name="alias-mode"
              label={t('Set a custom alias')}
              isChecked={values.aliasMode === 'custom'}
              onChange={() => handleAliasModeChange('custom')}
            />
            {needsCustomAliasField ? (
              <div className="fctl-radio-revealed-fields" aria-labelledby="alias-custom">
                <FormGroup fieldId="onsite-labels-alias" isStack>
                  <InputGroupHeading id="onsite-labels-alias-field-heading" isRequired>
                    {t('Custom alias')}
                  </InputGroupHeading>
                  <TextInput
                    id="onsite-labels-alias"
                    aria-labelledby="onsite-labels-alias-field-heading"
                    required
                    value={values.deviceAlias}
                    onChange={(_e, v) => onChange({ deviceAlias: v })}
                    placeholder="example-endpoint-123"
                  />
                </FormGroup>
              </div>
            ) : null}
          </div>
        </div>
      </StackItem>

      <StackItem>
        <Divider />
      </StackItem>

      <StackItem>
        <Title headingLevel="h3" size="md" className="fctl-cockpit-step-section-title">
          {t('Custom labels')}
        </Title>
        <div className="pf-v6-u-mt-md">
          <div className="fctl-cockpit-label-field-header-row">
            <div className="fctl-cockpit-label-field-header-row__field">
              <InputGroupHeading id="onsite-custom-label-key-heading">{t('Label key')}</InputGroupHeading>
            </div>
            <div className="fctl-cockpit-label-field-header-row__field">
              <InputGroupHeading id="onsite-custom-label-value-heading">{t('Label value')}</InputGroupHeading>
            </div>
            <div className="fctl-cockpit-label-field-header-row__remove-spacer" aria-hidden="true" />
          </div>
          {values.customLabels.map((row, index) => (
            <div key={`custom-label-${index}`} className="fctl-cockpit-label-field-row">
              <FormGroup fieldId={`onsite-custom-label-key-${index}`} className="fctl-cockpit-label-field-row__field">
                <TextInput
                  id={`onsite-custom-label-key-${index}`}
                  aria-labelledby="onsite-custom-label-key-heading"
                  value={row.key}
                  onChange={(_e, v) => updateCustomLabel(index, 'key', v)}
                  placeholder={t('Type key')}
                />
              </FormGroup>
              <FormGroup fieldId={`onsite-custom-label-value-${index}`} className="fctl-cockpit-label-field-row__field">
                <TextInput
                  id={`onsite-custom-label-value-${index}`}
                  aria-labelledby="onsite-custom-label-value-heading"
                  value={row.value}
                  onChange={(_e, v) => updateCustomLabel(index, 'value', v)}
                  placeholder={t('Type value')}
                />
              </FormGroup>
              <Button
                className="fctl-cockpit-label-field-row__remove"
                variant="plain"
                aria-label={index === 0 ? t('Clear label') : t('Remove label')}
                onClick={() => removeCustomLabel(index)}
              >
                <MinusCircleIcon />
              </Button>
            </div>
          ))}
          <Button
            variant="link"
            isInline
            icon={<AddCircleOIcon />}
            className={FCTL_LABEL_FIELD_ADD_ACTION_CLASS}
            onClick={addCustomLabel}
          >
            {t('Add key/value pair')}
          </Button>
        </div>
      </StackItem>

      <StackItem>
        <Divider />
      </StackItem>

      <StackItem>
        <Title headingLevel="h3" size="md" className="fctl-cockpit-step-section-title">
          {t('Mapping')}
        </Title>
        <div className="pf-v6-u-mt-md">
          <div className="fctl-cockpit-label-field-header-row">
            <div className="fctl-cockpit-label-field-header-row__field">
              <InputGroupHeading id="onsite-mapping-key-heading">{t('Label key')}</InputGroupHeading>
            </div>
            <div className="fctl-cockpit-label-field-header-row__field">
              <InputGroupHeading id="onsite-mapping-field-heading">{t('System info field')}</InputGroupHeading>
            </div>
            <div className="fctl-cockpit-label-field-header-row__remove-spacer" aria-hidden="true" />
          </div>
          {values.labelMappings.map((row, index) => (
            <div key={`label-mapping-${index}`} className="fctl-cockpit-label-field-row">
              <FormGroup fieldId={`onsite-mapping-key-${index}`} className="fctl-cockpit-label-field-row__field">
                <TextInput
                  id={`onsite-mapping-key-${index}`}
                  aria-labelledby="onsite-mapping-key-heading"
                  value={row.key}
                  onChange={(_e, v) => updateMapping(index, 'key', v)}
                  placeholder={t('Type key')}
                />
              </FormGroup>
              <FormGroup fieldId={`onsite-mapping-field-${index}`} className="fctl-cockpit-label-field-row__field">
                <TextInput
                  id={`onsite-mapping-field-${index}`}
                  aria-labelledby="onsite-mapping-field-heading"
                  value={row.systemInfoField}
                  onChange={(_e, v) => updateMapping(index, 'systemInfoField', v)}
                  placeholder={t('Input field')}
                />
              </FormGroup>
              <Button
                className="fctl-cockpit-label-field-row__remove"
                variant="plain"
                aria-label={index === 0 ? t('Clear mapping') : t('Remove mapping')}
                onClick={() => removeMapping(index)}
              >
                <MinusCircleIcon />
              </Button>
            </div>
          ))}
          <Button
            variant="link"
            isInline
            icon={<AddCircleOIcon />}
            className={FCTL_LABEL_FIELD_ADD_ACTION_CLASS}
            onClick={addMapping}
          >
            {t('Add mapping')}
          </Button>
        </div>
      </StackItem>
    </Stack>
  );
};

export default CockpitOnsiteSetupLabelsStep;
