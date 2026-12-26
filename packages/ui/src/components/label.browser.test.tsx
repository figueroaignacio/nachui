import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Checkbox } from './checkbox';
import { Field } from './field';
import { Input } from './input';
import { Label } from './label';

const tape = (label: Element) => getComputedStyle(label).getPropertyValue('--tape').trim();

it('sticks to the field after it without covering its text', async () => {
  const screen = await render(
    <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Label htmlFor="name">Workspace name</Label>
      <Input id="name" />
    </div>,
  );
  const label = screen.getByText('Workspace name').element();
  const field = screen.getByRole('textbox').element().getBoundingClientRect();
  expect(tape(label)).toBe('1');
  const overlap = label.getBoundingClientRect().bottom - field.top;
  expect(overlap).toBeGreaterThan(3);
  expect(overlap).toBeLessThan(9);
});

it('tapes a label that shares its row with a link', async () => {
  const screen = await render(
    <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Label htmlFor="password">Password</Label>
        <a href="#reset">Forgot it?</a>
      </div>
      <Input id="password" type="password" />
    </div>,
  );
  expect(tape(screen.getByText('Password').element())).toBe('1');
});

it('is plain text next to a checkbox and inside a field', async () => {
  const screen = await render(
    <div style={{ width: 280 }}>
      <div>
        <Checkbox id="terms" />
        <Label htmlFor="terms">Accept the terms</Label>
      </div>
      <Input aria-label="Other" />
      <Field>
        <Field.Label>Region</Field.Label>
        <Field.Control>
          <Input />
        </Field.Control>
      </Field>
    </div>,
  );
  expect(tape(screen.getByText('Accept the terms').element())).toBe('');
  expect(screen.getByText('Region').element()).toHaveAttribute('data-variant', 'plain');
});
