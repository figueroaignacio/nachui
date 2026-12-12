'use client';

import { Field } from '@repo/ui/components/field';
import { Input } from '@repo/ui/components/input';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Field',
  scope: { Field, Input },
  children: '…',
  controls: {
    orientation: choice(['vertical', 'horizontal', 'responsive'], 'vertical'),
    invalid: flag(),
    disabled: flag(),
  },
  render: ({ orientation, invalid, disabled }) => (
    <Field orientation={orientation} invalid={invalid} disabled={disabled} className="w-80">
      <Field.Label>Project name</Field.Label>
      <Field.Control>
        <Input placeholder="Checkout redesign" />
      </Field.Control>
      <Field.Description>Shown in the sidebar and in deploy emails.</Field.Description>
    </Field>
  ),
});
