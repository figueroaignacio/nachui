import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Default as ChainOfThoughtDemo } from '../demos/chain-of-thought/default';
import { Default as PlanDemo } from '../demos/plan/default';
import { Default as QueueDemo } from '../demos/queue/default';
import { Default as ReasoningDemo } from '../demos/reasoning/default';
import { Default as SourcesDemo } from '../demos/sources/default';
import { Default as SubagentDemo } from '../demos/subagent/default';
import { Default as TaskDemo } from '../demos/task/default';
import { Default as ToolDemo } from '../demos/tool/default';

const matchMedia = window.matchMedia.bind(window);
vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
  matchMedia(query.includes('prefers-reduced-motion') ? 'all' : query),
);

const demos: [string, React.ComponentType][] = [
  ['ChainOfThought', ChainOfThoughtDemo],
  ['Plan', PlanDemo],
  ['Queue', QueueDemo],
  ['Reasoning', ReasoningDemo],
  ['Sources', SourcesDemo],
  ['Subagent', SubagentDemo],
  ['Task', TaskDemo],
  ['Tool', ToolDemo],
];

const SETTLE = { timeout: 5000 };

function rotation(trigger: Element) {
  const angles = [...trigger.querySelectorAll('svg, span')].map((element) => {
    const { a, b } = new DOMMatrix(getComputedStyle(element).transform);
    return Math.abs(Math.round((Math.atan2(b, a) * 180) / Math.PI));
  });
  return Math.max(0, ...angles);
}

it.each(demos)('%s turns its arrow with reduced motion', async (_name, Demo) => {
  const { container } = await render(<Demo />);
  const trigger = container.querySelector<HTMLButtonElement>('button[aria-expanded]');
  if (!trigger) throw new Error('No trigger');
  const open = trigger.getAttribute('aria-expanded') === 'true';
  const start = rotation(trigger);

  trigger.click();
  await vi.waitFor(() => {
    expect(trigger.getAttribute('aria-expanded')).toBe(String(!open));
    expect(Math.abs(rotation(trigger) - start)).toBeGreaterThanOrEqual(90);
  }, SETTLE);

  trigger.click();
  await vi.waitFor(() => {
    expect(trigger.getAttribute('aria-expanded')).toBe(String(open));
    expect(rotation(trigger)).toBe(start);
  }, SETTLE);
});
