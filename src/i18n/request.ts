import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';

/**
 * Khmer is the default language. English is ready: set the NEXT_LOCALE cookie to "en"
 * (no locale prefix in URLs).
 */
export const locales = ['km', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'km';

export default getRequestConfig(async () => {
  const cookieLocale = cookies().get('NEXT_LOCALE')?.value;
  const locale: Locale = (locales as readonly string[]).includes(cookieLocale ?? '')
    ? (cookieLocale as Locale)
    : defaultLocale;
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    timeZone: 'Asia/Phnom_Penh',
  };
});
