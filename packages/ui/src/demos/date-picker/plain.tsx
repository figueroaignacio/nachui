'use client';

import { DatePicker } from '../../components/date-picker';
import { Field } from '../../components/field';
import { dayOfWeek, type PlainDate, today } from '../../lib/date';

function isUnavailable(date: PlainDate) {
  return date < today() || dayOfWeek(date) === 0;
}

export function Plain() {
  return (
    <Field className="max-w-sm">
      <Field.Label>Delivery date</Field.Label>
      <Field.Control>
        <DatePicker
          variant="plain"
          id="delivery-date-plain"
          name="deliveryDate"
          placeholder="Select a day"
          isDateDisabled={isUnavailable}
        />
      </Field.Control>
      <Field.Description>We deliver Monday to Saturday.</Field.Description>
    </Field>
  );
}
