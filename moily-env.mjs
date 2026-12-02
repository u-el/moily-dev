/* 11-27-1 개발 / 운영 구분. The GitHub Pages site and local servers are the development site;
   11-27-3 will pick the Firebase settings from the same check. */
export const MOILY_DEV_HOSTS=Object.freeze(['u-el.github.io','localhost','127.0.0.1']);
export function moilyIsDev(host=globalThis.location?.hostname||''){host=String(host).toLowerCase();return MOILY_DEV_HOSTS.includes(host)||host.endsWith('.localhost');}
