// D-60: bandeira por idioma (PT = Brasil, EN = Reino Unido). `id` evita clipPath duplicado na mesma página.
const PT = '<svg class="bandeira" viewBox="0 0 28 20" width="28" height="20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#009c3b"/><path d="M14 2.5 25.5 10 14 17.5 2.5 10Z" fill="#ffdf00"/><circle cx="14" cy="10" r="4.6" fill="#002776"/><path d="M9.6 9.1c3-.9 6.2-.5 8.8 1.2" stroke="#fff" stroke-width=".9" fill="none"/></svg>';
const EN = (id: string) => `<svg class="bandeira" viewBox="0 0 60 40" width="30" height="20" aria-hidden="true"><clipPath id="${id}"><rect width="60" height="40" rx="6"/></clipPath><g clip-path="url(#${id})"><rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="7"/></g></svg>`;
// D-143: demais bandeiras no mesmo desenho do app (src/components/BandeiraIdioma.tsx): es-419 = Espanha, zh-Hans = China, zh-Hant = Taiwan.
const R = (corpo: string) => `<svg class="bandeira" viewBox="0 0 60 40" width="30" height="20" aria-hidden="true">${corpo}</svg>`;
const OUTRAS: Record<string, string> = {
  es: R('<rect width="60" height="40" fill="#aa151b"/><rect y="10" width="60" height="20" fill="#f1bf00"/>'),
  ja: R('<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#bc002d"/>'),
  'zh-hans': R('<rect width="60" height="40" fill="#de2910"/><path d="M12 6l2.4 7.2H22l-6.1 4.4 2.3 7.2-6.2-4.4-6.1 4.4 2.3-7.2L2 13.2h7.6Z" fill="#ffde00"/>'),
  'zh-hant': R('<rect width="60" height="40" fill="#fe0000"/><rect width="30" height="20" fill="#000095"/><circle cx="15" cy="10" r="5" fill="#fff"/>'),
  ru: R('<rect width="60" height="40" fill="#fff"/><rect y="13.3" width="60" height="13.4" fill="#0039a6"/><rect y="26.7" width="60" height="13.3" fill="#d52b1e"/>'),
};
export const bandeira = (lang: string, id = 'bq') => (lang === 'pt' ? PT : lang === 'en' ? EN(id) : OUTRAS[lang] ?? '');
