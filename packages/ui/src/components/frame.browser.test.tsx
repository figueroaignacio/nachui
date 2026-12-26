import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Frame } from './frame';

const box = (element: Element) => element.getBoundingClientRect();

for (const spacing of ['sm', 'default', 'lg'] as const) {
  it(`keeps the same rail on every side with ${spacing} spacing`, async () => {
    const { container } = await render(
      <div style={{ width: 400 }}>
        <Frame spacing={spacing}>
          <Frame.Panel>One</Frame.Panel>
          <Frame.Panel>Two</Frame.Panel>
        </Frame>
      </div>,
    );
    const frame = box(container.querySelector('[data-slot="frame"]')!);
    const [first, last] = Array.from(container.querySelectorAll('[data-slot="frame-panel"]')).map(
      box,
    );
    const rail = { sm: 10, default: 16, lg: 24 }[spacing];
    expect(first!.top - frame.top).toBeCloseTo(rail, 0);
    expect(first!.left - frame.left).toBeCloseTo(rail, 0);
    expect(frame.right - first!.right).toBeCloseTo(rail, 0);
    expect(frame.bottom - last!.bottom).toBeCloseTo(rail, 0);
    expect(last!.top).toBeGreaterThan(first!.bottom);
  });
}
