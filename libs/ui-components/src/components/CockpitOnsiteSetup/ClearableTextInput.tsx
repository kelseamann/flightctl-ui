import * as React from 'react';
import { Button, InputGroup, InputGroupItem, TextInput } from '@patternfly/react-core';
import TimesIcon from '@patternfly/react-icons/dist/js/icons/times-icon';

import { useTranslation } from '../../hooks/useTranslation';

type ClearableTextInputProps = {
  id?: string;
  value: string;
  onChange: (_event: React.FormEvent<HTMLInputElement>, value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  required?: boolean;
  validated?: 'default' | 'success' | 'warning' | 'error';
  'aria-labelledby'?: string;
  className?: string;
  children?: React.ReactNode;
};

const ClearableTextInput = ({
  id,
  value,
  onChange,
  onClear,
  placeholder,
  required,
  validated = 'default',
  'aria-labelledby': ariaLabelledBy,
  className,
  children,
}: ClearableTextInputProps) => {
  const { t } = useTranslation();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange({} as React.FormEvent<HTMLInputElement>, '');
    onClear?.();
    inputRef.current?.focus();
  };

  const showClear = Boolean(value);
  const hasExtras = showClear || children;

  if (!hasExtras) {
    return (
      <TextInput
        ref={inputRef}
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        isRequired={required}
        validated={validated}
        aria-labelledby={ariaLabelledBy}
      />
    );
  }

  return (
    <InputGroup className={className}>
      <InputGroupItem isFill>
        <TextInput
          ref={inputRef}
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          isRequired={required}
          validated={validated}
          aria-labelledby={ariaLabelledBy}
        />
      </InputGroupItem>
      {showClear && (
        <InputGroupItem>
          <Button variant="plain" aria-label={t('Clear')} onClick={handleClear} icon={<TimesIcon />} />
        </InputGroupItem>
      )}
      {children}
    </InputGroup>
  );
};

export default ClearableTextInput;
