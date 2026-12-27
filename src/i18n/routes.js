export const SITE_URL = 'https://interpolat.com';

export const ROUTES = {
  home: {
    en: '/',
    es: '/es/',
  },
  privacy: {
    en: '/privacy/',
    es: '/es/privacidad/',
  },
  terms: {
    en: '/terms/',
    es: '/es/terminos/',
  },
  contact: {
    en: '/contact/',
    es: '/es/contacto/',
  },
};

export function getPageUrls(pageKey, lang) {
  const pair = ROUTES[pageKey];
  if (!pair) {
    throw new Error(`Unknown route key: ${pageKey}`);
  }

  const enPath = pair.en;
  const esPath = pair.es;
  const currentPath = pair[lang];

  return {
    currentPath,
    enPath,
    esPath,
    canonicalUrl: `${SITE_URL}${currentPath}`,
    enUrl: `${SITE_URL}${enPath}`,
    esUrl: `${SITE_URL}${esPath}`,
    xDefaultUrl: `${SITE_URL}${enPath}`,
  };
}
