import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Field } from './field';
import { Input } from './input';
import { Radio } from './radio';

const box = (element: Element | null) => element!.getBoundingClientRect();

it('tucks the label and the help behind the control', async () => {
  const { container } = await render(
    <div style={{ width: 320 }}>
      <Field invalid>
        <Field.Label>Name</Field.Label>
        <Field.Control>
          <Input />
        </Field.Control>
        <Field.Description>Shown in the sidebar.</Field.Description>
        <Field.Error errors={['Too short.']} />
      </Field>
    </div>,
  );
  const part = (name: string) => box(container.querySelector(`[data-slot="${name}"]`));
  const input = part('input');
  expect(part('field-label').bottom).toBeGreaterThan(input.top);
  expect(part('field-label').width).toBeLessThan(input.width / 2);
  expect(part('field-description').top).toBeLessThan(input.bottom);
  expect(part('field-description').left).toBeCloseTo(input.left + 10, 0);
  await expect
    .poll(() => Math.abs(part('field-error').top - part('field-description').bottom))
    .toBeLessThan(1.5);
  const hit = document.elementFromPoint(input.left + 40, input.top + 3);
  expect(hit).toBe(container.querySelector('[data-slot="input"]'));
});

it('leaves controls without a box as plain text', async () => {
  const { container } = await render(
    <Field>
      <Field.Label>Plan</Field.Label>
      <Field.Control>
        <Radio name="plan" value="pro" />
      </Field.Control>
      <Field.Description>Change it any time.</Field.Description>
    </Field>,
  );
  const style = getComputedStyle(container.querySelector('[data-slot="field-description"]')!);
  expect(style.paddingTop).toBe('0px');
  expect(style.marginTop).toBe('0px');
});
