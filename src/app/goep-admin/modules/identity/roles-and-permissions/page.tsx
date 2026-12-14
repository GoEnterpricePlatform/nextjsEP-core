"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { useModuleLocale } from "@/modules/modules/components/ModulePortal";
import { ActionMenu } from "@/shared/components/ActionMenu";
import { IdentityPermission, IdentityRole } from "@/modules/identity/roles/domain/domain";
import { clearIdentityRolesError } from "@/modules/identity/roles/redux/slice";
import { listIdentityRolesThunk } from "@/modules/identity/roles/redux/thunks/list";
import { listIdentityPermissionsThunk } from "@/modules/identity/roles/redux/thunks/list_permissions";
import { createIdentityRoleThunk } from "@/modules/identity/roles/redux/thunks/create";
import { updateIdentityRoleThunk } from "@/modules/identity/roles/redux/thunks/update";
import { deleteIdentityRoleThunk } from "@/modules/identity/roles/redux/thunks/delete";
import { setIdentityRolePermissionsThunk } from "@/modules/identity/roles/redux/thunks/set_permissions";
import { useAppDispatch, useAppSelector } from "@/shared/redux/hooks";

type DialogAction = "create" | "edit" | "delete" | "permissions";

export default function IdentityRolesAndPermissionsPage() {
  const { locale } = useModuleLocale();
  const dispatch = useAppDispatch();
  const { roles, permissions, canCreateRole, canUpdateRole, canDeleteRole, canAssignPermissions, isLoading, isLoadingPermissions, isSaving, deletingRoleId, isAssigningPermissions, error } = useAppSelector((state) => state.identityRolesReducer);
  const isPageLoading = isLoading || isLoadingPermissions;
  const [role, setRole] = useState<IdentityRole | null>(null);
  const [action, setAction] = useState<DialogAction | null>(null);
  const [name, setName] = useState("");
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>([]);
  const [moduleFilter, setModuleFilter] = useState("");
  const [saved, setSaved] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const actionLock = useRef(false);
  const isSpanish = locale === "es";

  const text = isSpanish ? {
    title: "Roles y permisos", description: "Administra los roles de la aplicación y sus permisos.", create: "Crear", id: "ID", name: "Nombre", actions: "Acciones", edit: "Editar", delete: "Eliminar", assign: "Asignar permisos", loading: "Cargando roles…", empty: "Todavía no hay roles", emptyHelp: "Crea un rol para organizar el acceso a los módulos.", createTitle: "Crear rol", editTitle: "Editar rol", createHelp: "Crea un rol nuevo para tu aplicación.", editHelp: "Actualiza el rol seleccionado.", namePlaceholder: "Escribe el nombre del rol", cancel: "Cancelar", createButton: "Crear", update: "Actualizar", saving: "Guardando…", deleteTitle: "Eliminar rol", deleteConfirm: "¿Seguro que quieres eliminar este rol? Esta acción no se puede deshacer.", deleting: "Eliminando…", permissionsTitle: "Asignar permisos", permissions: "Permisos", permissionsHelp: "Elige un módulo para revisar sus permisos. Al guardar, se reemplazarán los permisos actuales del rol.", module: "Módulo", allModules: "Todos los módulos", noPermissions: "No hay permisos disponibles.", savePermissions: "Guardar permisos", saved: "Los permisos del rol se actualizaron correctamente.", savingPermissions: "Guardando…", loadError: "No se pudieron cargar los roles.", table: "Lista de roles", more: "Más acciones para", unnamed: "Sin nombre",
  } : {
    title: "Roles and permissions", description: "Manage application roles and their permissions.", create: "Create", id: "ID", name: "Name", actions: "Actions", edit: "Edit", delete: "Delete", assign: "Assign permissions", loading: "Loading roles…", empty: "There are no roles yet", emptyHelp: "Create a role to organize access to your modules.", createTitle: "Create role", editTitle: "Edit role", createHelp: "Create a new role for your application.", editHelp: "Update the selected role.", namePlaceholder: "Enter role name", cancel: "Cancel", createButton: "Create", update: "Update", saving: "Saving…", deleteTitle: "Delete role", deleteConfirm: "Are you sure you want to delete this role? This action cannot be undone.", deleting: "Deleting…", permissionsTitle: "Assign permissions", permissions: "Permissions", permissionsHelp: "Choose a module to review its permissions. Saving replaces this role's current permissions.", module: "Module", allModules: "All modules", noPermissions: "No permissions are available.", savePermissions: "Save permissions", saved: "Role permissions updated successfully.", savingPermissions: "Saving…", loadError: "Could not load roles.", table: "Role list", more: "More actions for", unnamed: "Unnamed role",
  };

  useEffect(() => {
    void dispatch(listIdentityRolesThunk());
    void dispatch(listIdentityPermissionsThunk());
  }, [dispatch]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (action && dialog && !dialog.open) dialog.showModal();
    if (!action && dialog?.open) dialog.close();
  }, [action]);

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, IdentityPermission[]>();
    permissions.forEach((permission) => {
      const separator = permission.name.indexOf(".");
      const moduleKey = separator >= 0 ? permission.name.slice(0, separator) : "general";
      groups.set(moduleKey, [...(groups.get(moduleKey) ?? []), permission]);
    });
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([moduleKey, items]) => ({ module: moduleKey, items }));
  }, [permissions]);

  const closeDialog = () => {
    setAction(null);
    setRole(null);
    setName("");
    setSelectedPermissionIds([]);
    setModuleFilter("");
    dispatch(clearIdentityRolesError());
  };

  const openDialog = (nextAction: DialogAction, selectedRole: IdentityRole | null = null) => {
    dispatch(clearIdentityRolesError());
    setSaved(false);
    setRole(selectedRole);
    setName(selectedRole?.name ?? "");
    setSelectedPermissionIds(selectedRole ? selectedRole.permissions.map((permission) => permission.id) : []);
    setModuleFilter("");
    setAction(nextAction);
  };

  const submitRole = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    if (!normalizedName || normalizedName.length > 100 || actionLock.current || isSaving) return;
    actionLock.current = true;
    const result = role
      ? await dispatch(updateIdentityRoleThunk({ roleId: role.id, name: normalizedName }))
      : await dispatch(createIdentityRoleThunk(normalizedName));
    actionLock.current = false;
    if (updateIdentityRoleThunk.fulfilled.match(result) || createIdentityRoleThunk.fulfilled.match(result)) {
      closeDialog();
    }
  };

  const deleteRole = async () => {
    if (!role || actionLock.current || deletingRoleId) return;
    actionLock.current = true;
    const result = await dispatch(deleteIdentityRoleThunk(role.id));
    actionLock.current = false;
    if (deleteIdentityRoleThunk.fulfilled.match(result)) closeDialog();
  };

  const savePermissions = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!role || actionLock.current || isAssigningPermissions) return;
    actionLock.current = true;
    const result = await dispatch(setIdentityRolePermissionsThunk({ roleId: role.id, permissionIds: selectedPermissionIds }));
    actionLock.current = false;
    if (setIdentityRolePermissionsThunk.fulfilled.match(result)) {
      closeDialog();
      setSaved(true);
    }
  };

  const moduleTitles: Record<string, string> = isSpanish
    ? { identity: "Identity", catalog: "Catálogo", calendar: "Calendario", billing: "Facturación", communication: "Comunicación" }
    : { identity: "Identity", catalog: "Catalog", calendar: "Calendar", billing: "Billing", communication: "Communication" };
  const permissionTitles: Record<string, string> = isSpanish
    ? {
        "identity.admin.access": "Acceder al área de administración", "identity.admin.manage": "Administrar cuentas de administradores", "identity.user.read": "Ver cuentas de usuario", "identity.user.change.active": "Cambiar el estado de las cuentas de usuario", "identity.user.roles.assign": "Asignar roles a usuarios", "identity.role.create": "Crear roles", "identity.role.update": "Actualizar roles", "identity.role.delete": "Eliminar roles", "identity.role.permissions.assign": "Asignar permisos a roles", "identity.settings.read": "Ver la configuración del sistema", "identity.settings.update": "Actualizar la configuración del sistema", "identity.view": "Ver Identity", "identity.view.general": "Ver el resumen de Identity", "identity.view.users": "Ver usuarios", "identity.view.roles.permissions": "Ver roles y permisos", "identity.view.settings": "Ver la configuración de Identity",
        "catalog.view": "Ver Catálogo", "catalog.view.general": "Ver el resumen del catálogo", "catalog.view.variations": "Ver variaciones de productos", "catalog.view.paddle-plans": "Ver planes de Paddle", "catalog.view.polar-plans": "Ver planes de Polar", "calendar.view": "Ver Calendario", "calendar.create": "Crear calendarios", "calendar.update": "Actualizar calendarios", "calendar.delete": "Eliminar calendarios", "calendar.share": "Compartir calendarios", "calendar.event.create": "Crear eventos del calendario", "calendar.event.update": "Actualizar eventos del calendario", "calendar.event.delete": "Eliminar eventos del calendario", "billing.view": "Ver Facturación", "communication.view": "Ver Comunicación",
      }
    : {
        "identity.admin.access": "Access the admin area", "identity.admin.manage": "Manage administrator accounts", "identity.user.read": "View user accounts", "identity.user.change.active": "Change user account status", "identity.user.roles.assign": "Assign roles to users", "identity.role.create": "Create roles", "identity.role.update": "Update roles", "identity.role.delete": "Delete roles", "identity.role.permissions.assign": "Assign permissions to roles", "identity.settings.read": "View system settings", "identity.settings.update": "Update system settings", "identity.view": "View Identity", "identity.view.general": "View Identity overview", "identity.view.users": "View users", "identity.view.roles.permissions": "View roles and permissions", "identity.view.settings": "View Identity settings",
        "catalog.view": "View Catalog", "catalog.view.general": "View catalog overview", "catalog.view.variations": "View product variations", "catalog.view.paddle-plans": "View Paddle plans", "catalog.view.polar-plans": "View Polar plans", "calendar.view": "View Calendar", "calendar.create": "Create calendars", "calendar.update": "Update calendars", "calendar.delete": "Delete calendars", "calendar.share": "Share calendars", "calendar.event.create": "Create calendar events", "calendar.event.update": "Update calendar events", "calendar.event.delete": "Delete calendar events", "billing.view": "View Billing", "communication.view": "View Communication",
      };
  const moduleTitle = (moduleName: string) => moduleTitles[moduleName] ?? moduleName.charAt(0).toUpperCase() + moduleName.slice(1);
  const permissionTitle = (permission: IdentityPermission) => permissionTitles[permission.name] ?? permission.name;
  const isBusy = isSaving || Boolean(deletingRoleId) || isAssigningPermissions;

  return (
    <section className="space-y-6 text-black">
      <header className="border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-semibold tracking-tight">{text.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">{text.description}</p>
      </header>

      {saved && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{text.saved}</p>}
      {error && !action && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message || text.loadError}</p>}

      <div className="flex justify-end">
        {canCreateRole && <button type="button" onClick={() => openDialog("create")} disabled={isBusy || isPageLoading} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">{text.create}</button>}
      </div>

      {isPageLoading ? (
        <div role="status" className="rounded-xl border border-zinc-200 bg-white py-12 text-center text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Spinner />{text.loading}</span></div>
      ) : error && !roles.length ? null : roles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center"><p className="text-sm font-medium text-zinc-900">{text.empty}</p><p className="mt-1 text-sm text-zinc-500">{text.emptyHelp}</p></div>
      ) : (
        <div tabIndex={0} role="region" aria-label={text.table} className="overflow-x-auto rounded-xl border border-zinc-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">{text.table}</caption>
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-500"><tr><th scope="col" className="px-5 py-3">{text.id}</th><th scope="col" className="px-5 py-3">{text.name}</th>{(canUpdateRole || canDeleteRole || canAssignPermissions) && <th scope="col" className="px-5 py-3 text-right">{text.actions}</th>}</tr></thead>
            <tbody className="divide-y divide-zinc-100">
              {roles.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-zinc-50">
                  <td className="max-w-[20rem] break-all px-5 py-4 text-sm text-zinc-500">{item.id}</td>
                  <th scope="row" className="px-5 py-4 text-left font-medium text-black">{item.name || text.unnamed}</th>
                  {(canUpdateRole || canDeleteRole || canAssignPermissions) && <td className="px-5 py-4"><div className="flex justify-end">
                    <ActionMenu label={`${text.more} ${item.name}`} disabled={isBusy} items={[
                      ...(canUpdateRole ? [{ label: text.edit, onSelect: () => openDialog("edit", item) }] : []),
                      ...(canDeleteRole ? [{ label: text.delete, onSelect: () => openDialog("delete", item) }] : []),
                      ...(canAssignPermissions ? [{ label: text.assign, onSelect: () => openDialog("permissions", item) }] : []),
                    ]} />
                  </div></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {action && (
        <dialog ref={dialogRef} aria-labelledby="identity-role-dialog-title" onCancel={(event) => { if (isBusy) event.preventDefault(); else closeDialog(); }} onClick={(event) => { if (event.target === event.currentTarget && !isBusy) closeDialog(); }} className={`m-auto max-h-[min(90dvh,52rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-xl border border-zinc-200 bg-white text-left text-zinc-900 shadow-xl backdrop:bg-black/40 ${action === "permissions" ? "max-w-[760px] p-5 sm:p-7" : "max-w-[420px] p-7"}`}>
          {(action === "create" || action === "edit") && <>
            <h2 id="identity-role-dialog-title" className="text-xl font-semibold">{action === "create" ? text.createTitle : text.editTitle}</h2>
            <p className="mt-2 text-sm text-zinc-600">{action === "create" ? text.createHelp : text.editHelp}</p>
            <form onSubmit={submitRole} className="mt-5">
              <label htmlFor="identity-role-name" className="mb-1.5 block text-sm font-medium text-zinc-700">{text.name}</label>
              <input id="identity-role-name" type="text" autoFocus maxLength={100} required value={name} onChange={(event) => setName(event.target.value)} placeholder={text.namePlaceholder} disabled={isSaving} className="block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-black focus:ring-1 focus:ring-black disabled:bg-zinc-50" />
              {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message}</p>}
              <div className="mt-6 flex justify-end gap-2.5"><button type="button" onClick={closeDialog} disabled={isSaving} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">{text.cancel}</button><button type="submit" disabled={isSaving || !name.trim() || name.trim().length > 100} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-60">{isSaving && <Spinner />}{isSaving ? text.saving : action === "create" ? text.createButton : text.update}</button></div>
            </form>
          </>}

          {action === "delete" && <>
            <h2 id="identity-role-dialog-title" className="text-xl font-semibold">{text.deleteTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{text.deleteConfirm}</p>
            <p className="mt-3 break-all text-sm font-medium text-zinc-900">{role?.name}</p>
            {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message}</p>}
            <div className="mt-6 flex justify-end gap-2.5"><button type="button" onClick={closeDialog} disabled={Boolean(deletingRoleId)} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">{text.cancel}</button><button type="button" onClick={() => void deleteRole()} disabled={Boolean(deletingRoleId)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-60">{deletingRoleId && <Spinner />}{deletingRoleId ? text.deleting : text.delete}</button></div>
          </>}

          {action === "permissions" && <>
            <h2 id="identity-role-dialog-title" className="text-xl font-semibold">{text.permissionsTitle}</h2>
            <p className="mt-1 break-all text-sm text-zinc-600">{role?.name}</p>
            <form onSubmit={savePermissions} className="mt-5 border-t border-zinc-100 pt-5">
              <fieldset>
                <legend className="text-sm font-semibold text-zinc-900">{text.permissions}</legend>
                <p id="identity-role-permissions-help" className="mt-1 text-sm text-zinc-500">{text.permissionsHelp}</p>
                {groupedPermissions.length === 0 ? <p className="mt-4 text-sm text-zinc-500">{text.noPermissions}</p> : <>
                  <label htmlFor="identity-role-module" className="mb-1.5 mt-4 block text-sm font-medium text-zinc-700">{text.module}</label>
                  <div className="relative max-w-sm"><select id="identity-role-module" value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)} aria-describedby="identity-role-permissions-help" disabled={isAssigningPermissions} className="w-full appearance-none rounded-lg border border-zinc-300 bg-white py-2.5 pl-3 pr-10 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200"><option value="">{text.allModules}</option>{groupedPermissions.map(({ module }) => <option key={module} value={module}>{moduleTitle(module)}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" /></div>
                  <div className="mt-4 space-y-4">{groupedPermissions.filter(({ module }) => !moduleFilter || moduleFilter === module).map(({ module, items }) => <section key={module} aria-labelledby={`identity-role-module-${module}`} className="rounded-xl border border-zinc-200 p-4"><h3 id={`identity-role-module-${module}`} className="mb-3 text-sm font-semibold text-zinc-900">{moduleTitle(module)}</h3><div className="grid grid-cols-1 gap-2 md:grid-cols-2">{items.map((permission) => <label key={permission.id} htmlFor={`role-permission-${permission.id}`} className="flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-zinc-200 px-3 py-2.5 text-sm text-zinc-800 hover:bg-zinc-50 has-checked:border-zinc-500"><input id={`role-permission-${permission.id}`} type="checkbox" checked={selectedPermissionIds.includes(permission.id)} onChange={(event) => setSelectedPermissionIds((current) => event.target.checked ? [...current, permission.id] : current.filter((id) => id !== permission.id))} disabled={isAssigningPermissions} aria-describedby="identity-role-permissions-help" className="size-4 shrink-0 rounded border-zinc-400 accent-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black" /><span className="min-w-0 break-all font-medium">{permissionTitle(permission)}</span></label>)}</div></section>)}</div>
                </>}
              </fieldset>
              {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error.message}</p>}
              <div className="mt-6 flex flex-wrap justify-end gap-2.5"><button type="button" onClick={closeDialog} disabled={isAssigningPermissions} className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">{text.cancel}</button><button type="submit" disabled={isAssigningPermissions} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-60">{isAssigningPermissions && <Spinner />}{isAssigningPermissions ? text.savingPermissions : text.savePermissions}</button></div>
            </form>
          </>}
        </dialog>
      )}
    </section>
  );
}

function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />;
}
