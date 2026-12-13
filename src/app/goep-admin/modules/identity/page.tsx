"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { KeyRound, Settings2, UsersRound } from "lucide-react";

import { getIdentityGeneralSummaryThunk } from "@/modules/identity/general/redux/thunks/get_summary";
import { useModuleLocale } from "@/modules/modules/components/ModulePortal";
import { useAppDispatch, useAppSelector } from "@/shared/redux/hooks";

export default function IdentityOverviewPage() {
  const { locale } = useModuleLocale();
  const dispatch = useAppDispatch();
  const { summary, error, isLoading } = useAppSelector((state) => state.identityGeneralReducer);

  useEffect(() => {
    void dispatch(getIdentityGeneralSummaryThunk());
  }, [dispatch]);

  const text = locale === "es"
    ? {
        title: "General",
        description: "Administra quién puede acceder a la plataforma y qué puede hacer.",
        welcome: "Bienvenido a Identity",
        welcomeDescription: "Revisa las cuentas, organiza el acceso con roles y administra los permisos de cada módulo.",
        actions: "Acciones de Identity",
        reviewUsers: "Revisar usuarios",
        manageRoles: "Gestionar roles y permisos",
        viewUsers: "Ver usuarios",
        viewRoles: "Ver roles y permisos",
        settings: "Ver configuración",
        access: "Resumen de acceso",
        totalUsers: "Usuarios registrados",
        activeUsers: "Cuentas activas",
        inactiveOne: "cuenta inactiva",
        inactiveMany: "cuentas inactivas",
        roleCount: "Roles configurados",
        permissionCount: "Permisos disponibles",
        permissionSource: "Definidos por los módulos instalados",
        loading: "Cargando resumen...",
      }
    : {
        title: "General",
        description: "Manage who can access the platform and what they can do.",
        welcome: "Welcome to Identity",
        welcomeDescription: "Review accounts, organize access with roles, and manage each module's permissions.",
        actions: "Identity actions",
        reviewUsers: "Review users",
        manageRoles: "Manage roles and permissions",
        viewUsers: "View users",
        viewRoles: "View roles and permissions",
        settings: "View settings",
        access: "Access summary",
        totalUsers: "Registered users",
        activeUsers: "Active accounts",
        inactiveOne: "inactive account",
        inactiveMany: "inactive accounts",
        roleCount: "Configured roles",
        permissionCount: "Available permissions",
        permissionSource: "Defined by installed modules",
        loading: "Loading summary...",
      };
  const inactiveDetail = summary?.inactive_users === 1
    ? text.inactiveOne
    : text.inactiveMany;

  return (
    <div className="space-y-6 text-black">
      <header className="border-b border-zinc-200 pb-6">
        <h2 className="text-3xl font-semibold tracking-tight">{text.title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">{text.description}</p>
      </header>

      <section aria-labelledby="identity-welcome-title" className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
        <h3 id="identity-welcome-title" className="text-base font-semibold text-zinc-900">{text.welcome}</h3>
        <p className="mt-1.5 max-w-3xl text-sm leading-6 text-zinc-600">{text.welcomeDescription}</p>
        <nav aria-label={text.actions} className="mt-5 flex flex-wrap gap-3">
          {summary?.can_view_users && <Link href="/goep-admin/modules/identity/users" className="inline-flex min-h-11 items-center rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{text.reviewUsers}</Link>}
          {summary?.can_view_roles && <Link href="/goep-admin/modules/identity/roles-and-permissions" className="inline-flex min-h-11 items-center rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{text.manageRoles}</Link>}
          {summary?.can_view_settings && <Link href="/goep-admin/modules/identity/settings" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"><Settings2 size={16} aria-hidden="true" />{text.settings}</Link>}
        </nav>
      </section>

      {isLoading ? (
        <p role="status" className="py-8 text-center text-sm text-zinc-500">{text.loading}</p>
      ) : error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message}</div>
      ) : summary ? (
        <section aria-labelledby="identity-access-title">
          <h3 id="identity-access-title" className="mb-3 text-sm font-semibold text-zinc-900">{text.access}</h3>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard label={text.totalUsers} value={summary.total_users} href={summary.can_view_users ? "/goep-admin/modules/identity/users" : undefined} linkLabel={text.viewUsers} icon={<UsersRound size={18} aria-hidden="true" />} />
            <SummaryCard label={text.activeUsers} value={summary.active_users} detail={`${summary.inactive_users} ${inactiveDetail}`} />
            <SummaryCard label={text.roleCount} value={summary.role_count} href={summary.can_view_roles ? "/goep-admin/modules/identity/roles-and-permissions" : undefined} linkLabel={text.viewRoles} icon={<KeyRound size={18} aria-hidden="true" />} />
            <SummaryCard label={text.permissionCount} value={summary.permission_count} detail={text.permissionSource} />
          </div>
        </section>
      ) : null}
    </div>
  );
}

function SummaryCard({ label, value, detail, href, linkLabel, icon }: { label: string; value: number; detail?: string; href?: string; linkLabel?: string; icon?: ReactNode }) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-500">{label}</p>
        {icon && <span className="text-zinc-500">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-900">{value}</p>
      {href && linkLabel ? <Link href={href} className="mt-3 inline-flex min-h-10 items-center text-sm font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{linkLabel}<span aria-hidden="true" className="ml-1">→</span></Link> : detail ? <p className="mt-2 text-xs text-zinc-500">{detail}</p> : null}
    </article>
  );
}
