/** FormGroup class when using InputGroupHeading (see fctlFormGroupField.css). */
export const FCTL_FORM_GROUP_FIELD_CLASS = 'fctl-form-group-field';

/** Vertical stack of fields with 24px gap (accordion contents, credential blocks). */
export const FCTL_FORM_GROUP_FIELD_STACK_CLASS = 'fctl-form-group-field-stack';

/** Link button class when placed below FormGroup helper text. */
export const FCTL_FORM_GROUP_FIELD_ACTION_CLASS = 'fctl-form-group-field__action';

/** Link button class directly below repeatable label-field rows (8px — PF group vertical gap). */
export const FCTL_LABEL_FIELD_ADD_ACTION_CLASS = 'fctl-cockpit-label-field-add-action';

export const fctlFormGroupFieldClassName = (...classNames: (string | undefined)[]): string =>
  [FCTL_FORM_GROUP_FIELD_CLASS, ...classNames].filter(Boolean).join(' ');
