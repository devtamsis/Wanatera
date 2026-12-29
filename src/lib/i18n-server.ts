import { cookies } from "next/headers";
import { LANG_COOKIE, normalizeLocale, type Locale } from "./i18n";

export async function getLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    return normalizeLocale(store.get(LANG_COOKIE)?.value);
  } catch {
    return "en";
  }
}
