"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Boxes } from "lucide-react";
import axios from "axios";

import { listModules, moduleIconURL } from "@/modules/modules/api/modules";
import { ModuleSummary } from "@/modules/modules/domain/module";
import { useModuleLocale } from "@/modules/modules/components/ModulePortal";

export default function ModulesPage() {
  const [modules, setModules] = useState<ModuleSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { locale } = useModuleLocale();

  useEffect(() => {
    let isCurrent = true;
    listModules()
      .then((result) => { if (isCurrent) setModules(result); })
      .catch((reason: unknown) => {
        if (!isCurrent) return;
        setError(axios.isAxiosError(reason) && reason.response?.status === 403
          ? locale === "es" ? "No tienes permiso para ver los módulos." : "You do not have permission to view modules."
          : locale === "es" ? "No se pudieron cargar los módulos. Inténtalo de nuevo." : "Could not load modules. Please try again.");
      })
      .finally(() => { if (isCurrent) setIsLoading(false); });
    return () => { isCurrent = false; };
  }, [locale]);

  const text = locale === "es"
    ? { eyebrow: "Espacio de trabajo", title: "Módulos", description: "Módulos disponibles en esta instalación de GoEP Core.", empty: "No se encontraron módulos.", version: "Versión", loading: "Cargando módulos...", icon: "icono" }
    : { eyebrow: "Workspace", title: "Modules", description: "Available modules in this GoEP Core installation.", empty: "No modules found.", version: "Version", loading: "Loading modules...", icon: "icon" };

  return (
    <>
      <div className="mb-8 border-b border-zinc-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{text.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-black">{text.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">{text.description}</p>
      </div>

      {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {isLoading ? (
        <p role="status" className="py-10 text-center text-sm text-zinc-500">{text.loading}</p>
      ) : !error && modules.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-14 text-center"><p className="text-sm font-medium text-zinc-700">{text.empty}</p></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {modules.map((module) => {
            const iconURL = moduleIconURL(module.icon_url);
            const name = module.name.replaceAll("-", " ");
            const href = `/goep-admin/modules/${encodeURIComponent(module.name)}`;
            return (
              <Link key={module.name} href={href} className="group block rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-500">
                <div className="flex items-start gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                    {iconURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={iconURL} alt={`${name} ${text.icon}`} className="size-full object-contain p-1" />
                    ) : <Boxes size={22} aria-hidden="true" className="text-zinc-600" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-semibold capitalize text-black">{name}</h2>
                    <p className="mt-1 text-xs text-zinc-500">{text.version} {module.version}</p>
                  </div>
                </div>
                <p className="mt-5 min-h-10 text-sm leading-5 text-zinc-600">{module.summary}</p>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
