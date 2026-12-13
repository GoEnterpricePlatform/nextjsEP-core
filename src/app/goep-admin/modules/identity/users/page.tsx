"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { useModuleLocale } from "@/modules/modules/components/ModulePortal";
import { IdentityAdminUser, IdentityUserStatus, IdentityUsersQuery } from "@/modules/identity/users/domain/domain";
import { listIdentityUsersThunk } from "@/modules/identity/users/redux/thunks/list";
import { setIdentityUserActiveThunk } from "@/modules/identity/users/redux/thunks/set_active";
import { setIdentityUserRolesThunk } from "@/modules/identity/users/redux/thunks/set_roles";
import { clearIdentityUsersError } from "@/modules/identity/users/redux/slice";
import { useAppDispatch, useAppSelector } from "@/shared/redux/hooks";

function formatDate(value: string, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}

export default function IdentityUsersPageView() {
  const { locale } = useModuleLocale();
  const dispatch = useAppDispatch();
  const { data, isListing, updatingUserId, isAssigningRoles, error } = useAppSelector((state) => state.identityUsersReducer);
  const language = locale === "es" ? "es-ES" : "en-US";
  const [filters, setFilters] = useState({ query: "", role: "", status: "" as IdentityUserStatus });
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(1);
  const statusActionLock = useRef(false);
  const [roleUser, setRoleUser] = useState<IdentityAdminUser | null>(null);
  const roleDialogRef = useRef<HTMLDialogElement>(null);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const roleSaveLock = useRef(false);
  const [saved, setSaved] = useState(false);

  const loadUsers = useCallback((query: typeof applied, targetPage: number) => {
    const params: IdentityUsersQuery = {
      q: query.query,
      role: query.role,
      status: query.status,
      page: targetPage,
    };
    return dispatch(listIdentityUsersThunk(params));
  }, [dispatch]);

  useEffect(() => {
    void loadUsers({ query: "", role: "", status: "" }, 1);
  }, [loadUsers]);

  useEffect(() => {
    const dialog = roleDialogRef.current;
    if (roleUser && dialog && !dialog.open) dialog.showModal();
    if (!roleUser && dialog?.open) dialog.close();
  }, [roleUser]);

  const text = locale === "es"
    ? {
        title: "Usuarios", description: "Busca cuentas, revisa su acceso y administra sus roles.",
        search: "Buscar", email: "Correo electrónico", role: "Rol", allRoles: "Todos los roles", status: "Estado", allStatuses: "Todos los estados", active: "Activo", inactive: "Inactivo", filter: "Filtrar", clear: "Limpiar", count: "usuarios", page: "Página", of: "de", created: "Creado", access: "Acceso", actions: "Acciones", noRole: "Sin rol", noUsers: "No hay usuarios que coincidan", noUsersHelp: "Prueba otra búsqueda o cambia los filtros.", previous: "Anterior", next: "Siguiente", activate: "Activar", deactivate: "Desactivar", confirmActivate: "¿Quieres activar esta cuenta?", confirmDeactivate: "¿Quieres desactivar esta cuenta?", currentUser: "Tu cuenta", noPermission: "Sin permiso", assignRoles: "Asignar roles", saveRoles: "Guardar roles", cancel: "Cancelar", rolesHelp: "Selecciona los roles que tendrá esta cuenta.", noRoles: "No hay roles disponibles.", rolesSaved: "Los roles se guardaron correctamente.", loading: "Cargando usuarios...", filtering: "Filtrando…", saving: "Guardando…", updating: "Actualizando…", table: "Lista de usuarios", verified: "Correo verificado", notVerified: "Correo sin verificar",
      }
    : {
        title: "Users", description: "Search accounts, review their access, and manage their roles.",
        search: "Search", email: "Email", role: "Role", allRoles: "All roles", status: "Status", allStatuses: "All statuses", active: "Active", inactive: "Inactive", filter: "Filter", clear: "Clear", count: "users", page: "Page", of: "of", created: "Created", access: "Access", actions: "Actions", noRole: "No role", noUsers: "No matching users", noUsersHelp: "Try another search or adjust the filters.", previous: "Previous", next: "Next", activate: "Activate", deactivate: "Deactivate", confirmActivate: "Activate this account?", confirmDeactivate: "Deactivate this account?", currentUser: "Your account", noPermission: "No permission", assignRoles: "Assign roles", saveRoles: "Save roles", cancel: "Cancel", rolesHelp: "Select the roles this account should have.", noRoles: "No roles are available.", rolesSaved: "Roles were saved successfully.", loading: "Loading users...", filtering: "Filtering…", saving: "Saving…", updating: "Updating…", table: "User list", verified: "Email verified", notVerified: "Email not verified",
      };

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    setPage(1);
    const next = { ...filters };
    setApplied(next);
    void loadUsers(next, 1);
  };

  const clearFilters = () => {
    const empty = { query: "", role: "", status: "" as IdentityUserStatus };
    setFilters(empty);
    setApplied(empty);
    setPage(1);
    setSaved(false);
    void loadUsers(empty, 1);
  };

  const changeStatus = async (user: IdentityAdminUser) => {
    if (statusActionLock.current) return;
    const nextActive = !user.active;
    if (!window.confirm(nextActive ? text.confirmActivate : text.confirmDeactivate)) return;
    statusActionLock.current = true;
    const result = await dispatch(setIdentityUserActiveThunk({ userId: user.id, active: nextActive }));
    statusActionLock.current = false;
    if (setIdentityUserActiveThunk.fulfilled.match(result)) {
      void loadUsers(applied, page);
    }
  };

  const openRoleDialog = (user: IdentityAdminUser) => {
    dispatch(clearIdentityUsersError());
    setRoleUser(user);
    setSelectedRoleIds([...user.role_ids]);
  };

  const saveRoles = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!roleUser || roleSaveLock.current || isAssigningRoles) return;
    roleSaveLock.current = true;
    const result = await dispatch(setIdentityUserRolesThunk({ userId: roleUser.id, roleIds: selectedRoleIds }));
    if (setIdentityUserRolesThunk.fulfilled.match(result)) {
      setRoleUser(null);
      setSaved(true);
      void loadUsers(applied, page);
    }
    roleSaveLock.current = false;
  };

  return (
    <div className="space-y-6 text-black">
      <header className="border-b border-zinc-200 pb-6">
        <h2 className="text-3xl font-semibold tracking-tight">{text.title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">{text.description}</p>
      </header>

      {saved && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{text.rolesSaved}</p>}
      {error && !roleUser && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message}</div>}

      <form onSubmit={applyFilters} className="grid items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1fr)_minmax(10rem,0.7fr)_minmax(9rem,0.6fr)_auto_auto]">
        <div>
          <label htmlFor="identity-user-search" className="mb-1.5 block text-sm font-medium text-zinc-700">{text.search}</label>
          <input id="identity-user-search" type="search" value={filters.query} onChange={(event) => setFilters({ ...filters, query: event.target.value })} placeholder={text.email} className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200" />
        </div>
        <div>
          <label htmlFor="identity-user-role" className="mb-1.5 block text-sm font-medium text-zinc-700">{text.role}</label>
          <div className="relative">
            <select id="identity-user-role" value={filters.role} onChange={(event) => setFilters({ ...filters, role: event.target.value })} className="w-full appearance-none rounded-lg border border-zinc-300 bg-white py-2.5 pl-3 pr-10 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200">
              <option value="">{text.allRoles}</option>
              {data?.roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          </div>
        </div>
        <div>
          <label htmlFor="identity-user-status" className="mb-1.5 block text-sm font-medium text-zinc-700">{text.status}</label>
          <div className="relative">
          <select id="identity-user-status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value as IdentityUserStatus })} className="w-full appearance-none rounded-lg border border-zinc-300 bg-white py-2.5 pl-3 pr-10 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200">
              <option value="">{text.allStatuses}</option>
              <option value="active">{text.active}</option>
              <option value="inactive">{text.inactive}</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          </div>
        </div>
        <button type="submit" disabled={isListing} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
          {isListing && <Spinner />}{isListing ? text.filtering : text.filter}
        </button>
        <button type="button" onClick={clearFilters} disabled={isListing} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-60">{text.clear}</button>
      </form>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-500">{data?.total ?? 0} {text.count}</p>
        {!!data?.total && <p className="text-sm text-zinc-500">{text.page} {data.page} {text.of} {data.total_pages}</p>}
      </div>

      {isListing ? (
        <div role="status" className="rounded-xl border border-zinc-200 bg-white py-12 text-center text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Spinner />{text.loading}</span></div>
      ) : !error && data && data.users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-900">{text.noUsers}</p>
          <p className="mt-1 text-sm text-zinc-500">{text.noUsersHelp}</p>
        </div>
      ) : data && data.users.length > 0 ? (
        <>
          <div tabIndex={0} role="region" aria-label={text.table} className="overflow-x-auto rounded-xl border border-zinc-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <caption className="sr-only">{text.table}</caption>
              <thead className="bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <tr>
                  <th scope="col" className="px-4 py-3">{text.email}</th>
                  <th scope="col" className="px-4 py-3">{text.role}</th>
                  <th scope="col" className="px-4 py-3">{text.status}</th>
                  <th scope="col" className="px-4 py-3">{text.created}</th>
                  <th scope="col" className="px-4 py-3">{text.access}</th>
                  {(data.can_change_active || data.can_manage_roles) && <th scope="col" className="px-4 py-3 text-right">{text.actions}</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {data.users.map((user) => (
                  <tr key={user.id} className="text-zinc-700">
                    <th scope="row" className="max-w-[22rem] break-all px-4 py-4 font-medium text-zinc-900">
                      <span>{user.email}</span>
                      <span className="sr-only">{user.email_verified ? text.verified : text.notVerified}</span>
                    </th>
                    <td className="px-4 py-4">
                      {user.roles.length === 0 ? <span className="text-zinc-400">{text.noRole}</span> : <div className="flex flex-wrap gap-1.5">{user.roles.map((role) => <span key={role} className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700">{role}</span>)}</div>}
                    </td>
                    <td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${user.active ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600"}`}>{user.active ? text.active : text.inactive}</span></td>
                    <td className="whitespace-nowrap px-4 py-4 text-zinc-500">{formatDate(user.created_at, language)}</td>
                    <td className="px-4 py-4">
                      {data.can_change_active && !user.is_current_user ? (
                        <button type="button" onClick={() => void changeStatus(user)} disabled={updatingUserId !== null || isListing} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 ${user.active ? "border border-zinc-300 text-zinc-700 hover:bg-zinc-50" : "bg-black text-white hover:bg-zinc-800"}`}>
                          {updatingUserId === user.id && <Spinner />}{updatingUserId === user.id ? text.updating : user.active ? text.deactivate : text.activate}
                        </button>
                      ) : <span className="text-xs text-zinc-400">{user.is_current_user ? text.currentUser : text.noPermission}</span>}
                    </td>
                    {data.can_manage_roles && <td className="whitespace-nowrap px-4 py-4 text-right">{user.is_current_user ? <span className="text-xs text-zinc-400">{text.currentUser}</span> : <button type="button" onClick={() => openRoleDialog(user)} className="min-h-10 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{text.assignRoles}</button>}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav aria-label={locale === "es" ? "Páginas de usuarios" : "User pages"} className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => { const target = Math.max(1, page - 1); setPage(target); void loadUsers(applied, target); }} disabled={data.page <= 1 || isListing} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:border-zinc-200 disabled:text-zinc-400 disabled:hover:bg-white">{text.previous}</button>
            <button type="button" onClick={() => { const target = Math.min(data.total_pages, page + 1); setPage(target); void loadUsers(applied, target); }} disabled={data.page >= data.total_pages || isListing} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:border-zinc-200 disabled:text-zinc-400 disabled:hover:bg-white">{text.next}</button>
          </nav>
        </>
      ) : null}

      {roleUser && (
        <dialog ref={roleDialogRef} aria-labelledby="identity-role-dialog-title" onCancel={(event) => { if (isAssigningRoles) event.preventDefault(); else setRoleUser(null); }} onClick={(event) => { if (event.target === event.currentTarget && !isAssigningRoles) setRoleUser(null); }} className="m-auto max-h-[min(90dvh,48rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 text-left text-zinc-900 shadow-xl backdrop:bg-black/40 sm:p-7">
            <h3 id="identity-role-dialog-title" className="text-lg font-semibold text-zinc-900">{text.assignRoles}</h3>
            <p className="mt-1 break-all text-sm text-zinc-600">{roleUser.email}</p>
            <form onSubmit={saveRoles} className="mt-5 border-t border-zinc-100 pt-5">
              <fieldset>
                <legend className="text-sm font-semibold text-zinc-900">{text.role}</legend>
                <p className="mt-1 text-sm text-zinc-500">{text.rolesHelp}</p>
                {data?.roles.length ? (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {data.roles.map((role) => (
                      <label key={role.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-zinc-200 px-3 py-2.5 text-sm text-zinc-800 hover:bg-zinc-50 has-checked:border-zinc-500">
                        <input type="checkbox" checked={selectedRoleIds.includes(role.id)} onChange={(event) => setSelectedRoleIds((current) => event.target.checked ? [...current, role.id] : current.filter((id) => id !== role.id))} className="size-4 rounded border-zinc-400 accent-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black" />
                        <span className="min-w-0 break-words font-medium">{role.name}</span>
                      </label>
                    ))}
                  </div>
                ) : <p className="mt-4 text-sm text-zinc-500">{text.noRoles}</p>}
              </fieldset>
              {error && roleUser && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message}</p>}
              <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                <button type="button" onClick={() => setRoleUser(null)} disabled={isAssigningRoles} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-50">{text.cancel}</button>
                <button type="submit" disabled={isAssigningRoles} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">{isAssigningRoles && <Spinner />}{isAssigningRoles ? text.saving : text.saveRoles}</button>
              </div>
            </form>
        </dialog>
      )}
    </div>
  );
}

function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />;
}
