export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'd-tools-theme';

export const THEME_INIT_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}';var m=localStorage.getItem(k);var valid=m==='light'||m==='dark'||m==='system';var mode=valid?m:'system';var dark=mode==='dark'||(mode==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var root=document.documentElement;root.classList.toggle('dark',dark);root.dataset.themeMode=mode;root.style.colorScheme=dark?'dark':'light';}catch(e){}})();`;
