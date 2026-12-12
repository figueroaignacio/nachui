'use client';

import { z } from 'zod';
import { Field } from '@repo/ui/components/field';
import { Form } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';

import { defineSolo } from '../define';

const schema = z.object({ email: z.email('Enter an email like ada@northwind.dev.') });

export default defineSolo({
  name: 'Form',
  scope: { Field, Form, Input },
  children: '…',
  controls: {},
  render: () => (
    <Form schema={schema} onSubmit={() => {}} className="w-80 gap-4">
      <Form.Field name="email">
        <Field.Label>Email</Field.Label>
        <Field.Control>
          <Input type="email" autoComplete="email" required />
        </Field.Control>
        <Field.Error />
      </Form.Field>
      <Form.Submit fullWidth>Create account</Form.Submit>
    </Form>
  ),
});
