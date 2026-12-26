import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Dock } from './dock';

const LABELS = ['Home', 'Docs', 'Search', 'Theme'];

function highest(path: SVGPathElement) {
  const length = path.getTotalLength();
  let best = path.getPointAtLength(0);
  for (let step = 0; step <= 400; step += 1) {
    const point = path.getPointAtLength((length * step) / 400);
    if (point.y < best.y) best = point;
  }
  return best;
}

it('rests its swell on the active item and moves it under the pointer', async () => {
  const screen = await render(
    <div style={{ position: 'fixed', left: 80, top: 120 }}>
      <Dock floating={false} label="Bar">
        {LABELS.map((label) => (
          <Dock.Item key={label} label={label} active={label === 'Home'}>
            <svg />
          </Dock.Item>
        ))}
      </Dock>
    </div>,
  );
  const nav = screen.getByRole('navigation').element();
  const path = nav.querySelector<SVGPathElement>('[data-slot="dock-wave"] path')!;
  const away = (label: string) => {
    const item = screen.getByRole('button', { name: label }).element().getBoundingClientRect();
    const crest = nav.getBoundingClientRect().left + highest(path).x;
    return Math.abs(crest - (item.left + item.width / 2));
  };
  await expect.poll(() => away('Home')).toBeLessThan(12);
  await userEvent.hover(screen.getByRole('button', { name: 'Search' }));
  await expect.poll(() => away('Search')).toBeLessThan(8);
  await expect.poll(() => highest(path).y).toBeLessThan(-12);
});
