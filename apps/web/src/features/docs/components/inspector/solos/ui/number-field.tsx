'use client';

import { NumberField } from '@repo/ui/components/number-field';

import { defineSolo, flag } from '../define';

export default defineSolo({
  name: 'NumberField',
  scope: { NumberField },
  children: '…',
  controls: { disabled: flag(), readOnly: flag() },
  render: ({ disabled, readOnly }) => (
    <NumberField
      aria-label="Quantity"
      defaultValue={1}
      min={1}
      max={99}
      disabled={disabled}
      readOnly={readOnly}
    >
      <NumberField.Group>
        <NumberField.Decrement />
        <NumberField.Input />
        <NumberField.Increment />
      </NumberField.Group>
    </NumberField>
  ),
});
