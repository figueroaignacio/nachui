/** The bottom of a list fades out, so a row needs this much air to be read. */
const FADE = 40;

/**
 * Brings the link of the current page into view. It stays put when the link is
 * already there, moves just enough when it is one step away, and centers it
 * when it is further.
 */
export function revealActiveLink(list: HTMLElement) {
  const link = list.querySelector<HTMLElement>('[aria-current="page"]');
  if (!link || list.clientHeight === 0) return;

  const view = list.getBoundingClientRect();
  const row = link.getBoundingClientRect();
  const above = view.top + (list.scrollTop > 0 ? FADE : 0) - row.top;
  const below = row.bottom - (view.bottom - FADE);
  if (above <= 0 && below <= 0) return;

  const isNear = Math.max(above, below) <= row.height * 2;
  const centered = row.top - view.top - (view.height - row.height) / 2;
  const distance = isNear ? (above > 0 ? -above : below) : centered;
  list.scrollTo({ top: list.scrollTop + distance, behavior: 'instant' });
}

/**
 * The same, inline, for the first paint: the server sends the list scrolled to
 * the top, and waiting for React to move it would show as a jump.
 */
export const REVEAL_ACTIVE_LINK_SCRIPT = `(()=>{const a=document.querySelector('[data-sidebar-rail] [aria-current="page"]');const l=a&&a.closest('[data-docs-list]');if(!l||!l.clientHeight)return;const v=l.getBoundingClientRect(),r=a.getBoundingClientRect();if(r.bottom>v.bottom-${FADE})l.scrollTop=r.top-v.top-(v.height-r.height)/2})()`;
