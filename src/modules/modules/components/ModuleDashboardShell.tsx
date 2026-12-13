"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useModuleLocale } from "./ModulePortal";

interface ModuleLink {
  label: string;
  href: string;
  matchChildren?: boolean;
}

const moduleNavigation: Record<string, ModuleLink[]> = {
  catalog: [
    { label: "Variations", href: "/goep-admin/modules/catalog" },
    { label: "Paddle plans", href: "/goep-admin/modules/catalog/paddle", matchChildren: true },
  ],
  identity: [
    { label: "General", href: "/goep-admin/modules/identity" },
    { label: "Users", href: "/goep-admin/modules/identity/users" },
    { label: "Roles and permissions", href: "/goep-admin/modules/identity/roles-and-permissions" },
  ],
  billing: [
    { label: "Overview", href: "/goep-admin/modules/billing" },
    { label: "Example group", href: "/goep-admin/modules/billing/example-group" },
    { label: "Example child", href: "/goep-admin/modules/billing/example-group/example" },
  ],
  communication: [
    { label: "Overview", href: "/goep-admin/modules/communication" },
    { label: "Example group", href: "/goep-admin/modules/communication/example-group" },
    { label: "Example child", href: "/goep-admin/modules/communication/example-group/example" },
  ],
};

export function ModuleDashboardShell({
  moduleName,
  children,
}: {
  moduleName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale } = useModuleLocale();
  const links = moduleNavigation[moduleName] ?? [];
  const localizedLabel: Record<string, string> = locale === "es"
    ? { Variations: "Variaciones", "Paddle plans": "Planes de Paddle", General: "General", Users: "Usuarios", "Roles and permissions": "Roles y permisos", Overview: "Resumen", "Example group": "Grupo de ejemplo", "Example child": "Elemento de ejemplo" }
    : {};
  const moduleTitle = locale === "es" && moduleName === "identity"
    ? "Identidad"
    : moduleName.replaceAll("-", " ");

  return (
    <div className="min-h-screen w-full">
      <ModuleTopBar title={moduleTitle} />
      <div className="flex min-h-[calc(100dvh-4rem)] w-full flex-col md:flex-row">
        <aside className="w-full border-b border-zinc-200 bg-white px-4 py-6 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
          <nav aria-label={`${moduleName} module navigation`} className="flex flex-col gap-1">
            {links.map((link) => {
              const active = pathname === link.href || (link.matchChildren === true && pathname.startsWith(`${link.href}/`));
              return (
                <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-black text-white" : "text-zinc-700 hover:bg-zinc-100 hover:text-black"}`}>
                  {localizedLabel[link.label] ?? link.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 px-6 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

export function ModuleSimpleShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full">
      <ModuleTopBar />
      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-8">{children}</main>
    </div>
  );
}

function ModuleTopBar({ title = "Dashboard" }: { title?: string }) {
  return (
    <header className="grid h-16 grid-cols-[16rem_minmax(0,1fr)] border-b border-zinc-200">
      <div className="flex items-center border-r border-zinc-200 px-6">
        <Link href="/goep-admin/modules" className="text-lg font-bold tracking-tight text-black">GoEP</Link>
      </div>
      <div className="flex items-center px-6 lg:px-8">
        <h1 className="text-lg font-semibold capitalize text-zinc-900">{title}</h1>
      </div>
    </header>
  );
}
