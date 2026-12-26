import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Card } from './card';

function seamOf(card: Element) {
  return parseFloat((card as HTMLElement).style.getPropertyValue('--card-seam'));
}

function gap(card: Element) {
  const footer = card.querySelector('[data-slot="card-footer"]')!;
  return footer.getBoundingClientRect().top - card.getBoundingClientRect().top;
}

it('cuts the notches where the footer starts, inside a form and after it grows', async () => {
  const demo = (text: string) => (
    <Card style={{ width: 300, height: 'auto' }}>
      <form className="relative">
        <Card.Header>
          <Card.Title>Sign in</Card.Title>
        </Card.Header>
        <Card.Content>{text}</Card.Content>
        <Card.Footer>Footer</Card.Footer>
      </form>
    </Card>
  );
  const screen = await render(demo('Short'));
  const card = screen.container.querySelector('[data-slot="card"]')!;
  await expect.element(card as HTMLElement).toHaveAttribute('data-seam');
  expect(Math.abs(seamOf(card) - gap(card))).toBeLessThan(1);
  const before = seamOf(card);

  await screen.rerender(demo('A much longer body that wraps. '.repeat(12)));
  await expect.poll(() => seamOf(card)).toBeGreaterThan(before);
  expect(Math.abs(seamOf(card) - gap(card))).toBeLessThan(1);
  expect(getComputedStyle(card, '::before').maskImage).toContain('radial-gradient');
});

it('leaves a card without a footer whole', async () => {
  const screen = await render(
    <Card>
      <Card.Content>Body</Card.Content>
    </Card>,
  );
  const card = screen.container.querySelector('[data-slot="card"]')!;
  expect(card.hasAttribute('data-seam')).toBe(false);
});
