import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Tabs } from '../components/tabs';
import { ScrollArea } from '../components/scroll-area';
import { Table } from '../components/table';

const SECTIONS = ['Overview', 'Install', 'Anatomy', 'Features', 'Variants', 'Keyboard', 'API'];

function frame() {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

describe('scroll hints', () => {
  it('fades the end of a row of tabs that overflows, then the start once scrolled', async () => {
    await render(
      <div style={{ width: 240 }}>
        <Tabs defaultValue="Overview" variant="segmented">
          <Tabs.List>
            {SECTIONS.map((section) => (
              <Tabs.Trigger key={section} value={section}>
                {section}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs>
      </div>,
    );
    const list = document.querySelector<HTMLElement>('[role="tablist"]')!;
    await frame();
    expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    expect(list.style.getPropertyValue('--scroll-fade-start')).toBe('0px');
    expect(list.style.getPropertyValue('--scroll-fade-end')).toBe('1.5rem');
    expect(getComputedStyle(list).maskImage).toContain('linear-gradient');

    list.scrollTo({ left: list.scrollWidth, behavior: 'instant' });
    await frame();
    expect(list.style.getPropertyValue('--scroll-fade-start')).toBe('1.5rem');
    expect(list.style.getPropertyValue('--scroll-fade-end')).toBe('0px');
  });

  it('shows no hint when the content fits', async () => {
    await render(
      <ScrollArea variant="plain" style={{ height: 200 }}>
        <p>Short</p>
      </ScrollArea>,
    );
    const viewport = document.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]')!;
    await frame();
    expect(viewport.style.getPropertyValue('--scroll-fade-start')).toBe('0px');
    expect(viewport.style.getPropertyValue('--scroll-fade-end')).toBe('0px');
  });

  it('shades the side of a wide table that has more columns', async () => {
    await render(
      <div style={{ width: 200 }}>
        <Table>
          <Table.Body>
            <Table.Row>
              {['Prop', 'Type', 'Default', 'Description', 'Since'].map((cell) => (
                <Table.Cell key={cell} style={{ minWidth: 120 }}>
                  {cell}
                </Table.Cell>
              ))}
            </Table.Row>
          </Table.Body>
        </Table>
      </div>,
    );
    const container = document.querySelector<HTMLElement>('[data-slot="table-container"]')!;
    await frame();
    const opacity = (pseudo: string) => Number(getComputedStyle(container, pseudo).opacity);
    expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
    expect(opacity('::before')).toBe(0);
    expect(opacity('::after')).toBe(1);

    container.scrollTo({ left: container.scrollWidth, behavior: 'instant' });
    await frame();
    expect(opacity('::before')).toBe(1);
    expect(opacity('::after')).toBe(0);
  });
});
