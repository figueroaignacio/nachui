'use client';

import * as React from 'react';
import { Field } from '../../components/field';
import { NumberField } from '../../components/number-field';

export function Currency() {
  const id = React.useId();

  return (
    <Field className="max-w-56">
      <Field.Label>Monthly ad budget</Field.Label>
      <Field.Control>
        <NumberField
          id={id}
          name="budget"
          defaultValue={1500}
          min={0}
          max={20000}
          step={50}
          largeStep={500}
          format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        >
          <NumberField.Group>
            <NumberField.Decrement aria-label="Decrease by $50" />
            <NumberField.Input />
            <NumberField.Increment aria-label="Increase by $50" />
          </NumberField.Group>
        </NumberField>
      </Field.Control>
      <Field.Description>Rounded to the nearest $50.</Field.Description>
    </Field>
  );
}
