export const SIDEBAR_STATE_KEY = 'docs-sidebar';
export const COLLAPSED = 'collapsed';

/**
 * Whether the docs sidebar is hidden lives on `<html>`, where the styles read
 * it, and in `localStorage`, so the choice survives a reload. This script puts
 * it back before the first paint.
 */
export const SIDEBAR_STATE_SCRIPT = `try{if(localStorage.getItem('${SIDEBAR_STATE_KEY}')==='${COLLAPSED}')document.documentElement.dataset.docsSidebar='${COLLAPSED}'}catch{}`;
