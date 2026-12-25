import { expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Response } from './response';

function carets(root: Element) {
  const drawn = [root, ...root.querySelectorAll('*')].filter((element) => {
    const style = getComputedStyle(element, '::after');
    return style.content === '""' && parseFloat(style.borderInlineEndWidth) >= 2;
  });
  const fallback = root.querySelector<HTMLElement>('[data-response-caret]');
  return {
    drawn: drawn.map((element) => element.textContent),
    fallback: fallback !== null && getComputedStyle(fallback).display !== 'none',
  };
}

const cases: [string, React.ReactNode, string][] = [
  [
    'a paragraph',
    <>
      <p key="a">First</p>
      <p key="b">Last</p>
    </>,
    'Last',
  ],
  ['a heading', <h2 key="a">Title</h2>, 'Title'],
  [
    'a list',
    <>
      <p key="a">Intro</p>
      <ul key="b">
        <li>One</li>
        <li>Two</li>
      </ul>
    </>,
    'Two',
  ],
  [
    'a nested list',
    <ul key="a">
      <li>One</li>
      <li>
        Two
        <ul>
          <li>Deep</li>
          <li>Deeper</li>
        </ul>
      </li>
    </ul>,
    'Deeper',
  ],
  [
    'a code block',
    <pre key="a">
      <code>pnpm test</code>
    </pre>,
    'pnpm test',
  ],
  [
    'a quote',
    <blockquote key="a">
      <p>Said</p>
      <p>Done</p>
    </blockquote>,
    'Done',
  ],
  [
    'a paragraph that ends in bold',
    <p key="a">
      Ends in <strong>bold</strong>
    </p>,
    'Ends in bold',
  ],
  [
    'Response.Content',
    <Response.Content key="a">
      <p>First</p>
      <p>Last</p>
    </Response.Content>,
    'Last',
  ],
];

it.each(cases)('draws one caret after the last character of %s', async (_name, children, text) => {
  const screen = await render(
    <Response isStreaming data-testid="response">
      {children}
    </Response>,
  );
  const root = screen.getByTestId('response').element();
  expect(carets(root)).toEqual({ drawn: [text], fallback: false });
});

it('falls back to its own caret after plain text, and draws none once it stops', async () => {
  const screen = await render(
    <Response isStreaming data-testid="response">
      Plain text
    </Response>,
  );
  const root = screen.getByTestId('response').element();
  expect(carets(root)).toEqual({ drawn: [], fallback: true });
  await screen.rerender(
    <Response data-testid="response">
      <p>Done</p>
    </Response>,
  );
  expect(carets(root)).toEqual({ drawn: [], fallback: false });
});
