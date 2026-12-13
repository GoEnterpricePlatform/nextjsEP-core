"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { signOutThunk } from "@/modules/identity/auth/redux/thunks/sign_out";
import { useAppDispatch, useAppSelector } from "@/shared/redux/hooks";

type Locale = "en" | "es";

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";

  try {
    const savedLocale = window.localStorage.getItem("goep_locale");
    if (savedLocale === "es" || savedLocale === "en") return savedLocale;
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }

  return window.navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void }>({
  locale: "en",
  setLocale: () => undefined,
});

export function useModuleLocale() {
  return useContext(LocaleContext);
}

export function ModulePortal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { auth, isInitializing } = useAppSelector((state) => state.authReducer);
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    if (isInitializing) return;
    if (!auth) router.replace("/auth/sign-in");
  }, [auth, isInitializing, router]);

  const context = useMemo(
    () => ({
      locale,
      setLocale: (nextLocale: Locale) => {
        try {
          localStorage.setItem("goep_locale", nextLocale);
        } catch {
          // Keep the current selection for this session if storage is unavailable.
        }
        setLocaleState(nextLocale);
      },
    }),
    [locale],
  );

  const isModuleRoute = pathname.startsWith("/goep-admin/modules/");

  if (isInitializing || !auth) return null;

  return (
    <LocaleContext.Provider value={context}>
      <div className="min-h-screen bg-white">
        {!isModuleRoute && <ModuleAccountHeader />}
        <main className={isModuleRoute ? "min-h-screen" : "mx-auto w-full max-w-7xl px-6 py-12 lg:px-8"}>
          {children}
        </main>
      </div>
    </LocaleContext.Provider>
  );
}

function ModuleAccountHeader() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { auth } = useAppSelector((state) => state.authReducer);
  const { locale, setLocale } = useModuleLocale();
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [selectedLocale, setSelectedLocale] = useState<Locale>(locale);
  const [isSavingLanguage, setIsSavingLanguage] = useState(false);
  const [languageError, setLanguageError] = useState("");

  if (!auth) return null;

  const text = locale === "es"
    ? { account: "Menú de cuenta", language: "Idioma", signOut: "Cerrar sesión", choose: "Elige tu idioma", description: "Selecciona el idioma para GoEP Core.", spanish: "Español", english: "Inglés", cancel: "Cancelar", save: "Guardar idioma", saving: "Guardando…" }
    : { account: "Account menu", language: "Language", signOut: "Sign out", choose: "Choose your language", description: "Select the language for GoEP Core.", spanish: "Spanish", english: "English", cancel: "Cancel", save: "Save language", saving: "Saving…" };

  const saveLanguage = async () => {
    setIsSavingLanguage(true);
    setLanguageError("");
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE;
      const backendOrigin = apiBase?.replace(/\/api\/v1\/?$/, "");
      if (backendOrigin) {
        await fetch(new URL("/language", `${backendOrigin}/`), {
          method: "POST",
          credentials: "include",
          redirect: "manual",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: new URLSearchParams({ locale: selectedLocale, return_to: "/goep-admin/modules" }),
        });
      }
      setLocale(selectedLocale);
      setIsLanguageOpen(false);
      router.refresh();
    } catch {
      setLanguageError(locale === "es" ? "No se pudo guardar el idioma." : "Could not save the language.");
    } finally {
      setIsSavingLanguage(false);
    }
  };

  const signOut = async () => {
    await dispatch(signOutThunk());
    router.replace("/auth/sign-in");
  };

  return (
    <header className="border-b border-zinc-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
        <a href="/goep-admin/modules" className="text-sm font-bold tracking-[0.2em] text-black">
          GOEP CORE
        </a>
        <details className="relative">
          <summary aria-label={text.account} className="relative flex size-10 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full bg-zinc-900 text-sm font-semibold text-white outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2">
            <span aria-hidden="true">{auth.user.email.charAt(0).toUpperCase()}</span>
            {auth.user.img_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={auth.user.img_url} alt="" aria-hidden="true" onError={(event) => { event.currentTarget.hidden = true; }} className="absolute inset-0 size-full object-cover" />
            )}
          </summary>
          <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-2 shadow-lg">
            <p className="truncate px-3 py-2 text-sm text-zinc-600">{auth.user.email}</p>
            <button type="button" onClick={() => { setSelectedLocale(locale); setIsLanguageOpen(true); }} className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
              {text.language}
            </button>
            <div className="my-1 border-t border-zinc-100" />
            <button type="button" onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
              {text.signOut}
            </button>
          </div>
        </details>
      </div>

      {isLanguageOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsLanguageOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="module-language-title" className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-xl">
            <h2 id="module-language-title" className="text-xl font-semibold tracking-tight">{text.choose}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{text.description}</p>
            <fieldset className="mt-5 space-y-3">
              <legend className="sr-only">{text.choose}</legend>
              {(["es", "en"] as const).map((value) => (
                <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-sm hover:bg-zinc-50 has-checked:border-zinc-500">
                  <input type="radio" name="locale" value={value} checked={selectedLocale === value} onChange={() => setSelectedLocale(value)} className="size-4 accent-black" />
                  <span>{value === "es" ? text.spanish : text.english}</span>
                </label>
              ))}
            </fieldset>
            {languageError && <p role="alert" className="mt-3 text-sm text-red-700">{languageError}</p>}
            <div className="mt-6 flex justify-end gap-2.5">
              <button type="button" onClick={() => setIsLanguageOpen(false)} disabled={isSavingLanguage} className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">{text.cancel}</button>
              <button type="button" onClick={saveLanguage} disabled={isSavingLanguage} className="rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50">{isSavingLanguage ? text.saving : text.save}</button>
            </div>
          </section>
        </div>
      )}
    </header>
  );
}
