'use client';

import { NumberField } from '../../components/number-field';

export function Plain() {
  return (
    <div className="w-40">
      <NumberField variant="plain" defaultValue={2} min={1} max={10} aria-label="Guests">
        <NumberField.Group>
          <NumberField.Decrement />
          <NumberField.Input />
          <NumberField.Increment />
        </NumberField.Group>
      </NumberField>
    </div>
  );
}
