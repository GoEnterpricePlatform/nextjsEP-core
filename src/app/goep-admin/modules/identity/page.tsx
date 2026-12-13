"use client";

import Link from "next/link";
import { KeyRound, UsersRound } from "lucide-react";
import { useModuleLocale } from "@/modules/modules/components/ModulePortal";

export default function IdentityOverviewPage() {
  const { locale } = useModuleLocale();
  const text = locale === "es"
    ? { eyebrow: "Identidad", title: "General", description: "Administra usuarios, roles y permisos de esta instalación.", roles: "Roles y permisos", rolesDescription: "Revisa el acceso por rol y la asignación de permisos.", users: "Usuarios", usersDescription: "La administración de usuarios de Identity está disponible en el admin del backend." }
    : { eyebrow: "Identity", title: "General", description: "Manage users, roles, and permissions for this installation.", roles: "Roles and permissions", rolesDescription: "Review role access and permission assignments.", users: "Users", usersDescription: "Identity user management is available in the backend admin." };

  return (
    <div className="space-y-6 text-black">
      <header className="border-b border-zinc-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{text.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{text.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">{text.description}</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/goep-admin/modules/identity/roles-and-permissions" className="rounded-xl border border-zinc-200 bg-white p-5 hover:border-zinc-500">
          <KeyRound size={22} aria-hidden="true" className="text-zinc-600" />
          <h2 className="mt-4 font-semibold">{text.roles}</h2>
          <p className="mt-1 text-sm text-zinc-600">{text.rolesDescription}</p>
        </Link>
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <UsersRound size={22} aria-hidden="true" className="text-zinc-600" />
          <h2 className="mt-4 font-semibold">{text.users}</h2>
          <p className="mt-1 text-sm text-zinc-600">{text.usersDescription}</p>
        </div>
      </div>
    </div>
  );
}
