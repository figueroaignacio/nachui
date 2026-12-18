export const SIDEBAR_STATE_KEY = 'docs-sidebar';
export const COLLAPSED = 'collapsed';

export const SIDEBAR_STATE_SCRIPT = `try{if(localStorage.getItem('${SIDEBAR_STATE_KEY}')==='${COLLAPSED}')document.documentElement.dataset.docsSidebar='${COLLAPSED}'}catch{}`;
