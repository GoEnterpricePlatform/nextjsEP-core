"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import { getModule } from "@/modules/modules/api/modules";
import { ModuleSummary } from "@/modules/modules/domain/module";
import { useModuleLocale } from "@/modules/modules/components/ModulePortal";

export function ModulePageContent({
  moduleName,
  section = "",
}: {
  moduleName: string;
  section?: string;
}) {
  const [module, setModule] = useState<ModuleSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { locale } = useModuleLocale();

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setError("");
    getModule(moduleName)
      .then((result) => { if (isCurrent) setModule(result); })
      .catch((reason: unknown) => {
        if (!isCurrent) return;
        setError(axios.isAxiosError(reason) && reason.response?.status === 404
          ? locale === "es" ? "No se encontró el módulo solicitado." : "The requested module was not found."
          : axios.isAxiosError(reason) && reason.response?.status === 403
            ? locale === "es" ? "No tienes permiso para ver este módulo." : "You do not have permission to view this module."
            : locale === "es" ? "No se pudo cargar el módulo. Inténtalo de nuevo." : "Could not load this module. Please try again.");
      })
      .finally(() => { if (isCurrent) setIsLoading(false); });
    return () => { isCurrent = false; };
  }, [locale, moduleName]);

  const text = locale === "es"
    ? { eyebrow: "Módulo", version: "Versión", loading: "Cargando módulo...", overview: "General" }
    : { eyebrow: "Module", version: "Version", loading: "Loading module...", overview: "Overview" };
  const pageTitle = section ? section.split("/").at(-1)?.replaceAll("-", " ") : text.overview;

  return (
    <div className="space-y-6">
      {isLoading ? (
        <p role="status" className="py-10 text-center text-sm text-zinc-500">{text.loading}</p>
      ) : error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : module ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{text.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight capitalize text-black">{pageTitle}</h1>
          <p className="mt-2 text-sm text-zinc-500">{text.version} {module.version}</p>
          <p className="mt-6 max-w-2xl text-sm leading-6 text-zinc-600">{module.summary}</p>
        </section>
      ) : null}
    </div>
  );
}
