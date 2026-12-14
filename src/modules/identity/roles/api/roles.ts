import { AxiosError } from "axios";
import { api } from "@/shared/api/axios_client";
import { IdentityRole, IdentityRolesData } from "../domain/domain";

function throwApiError(err: unknown): never {
  const axiosError = err as AxiosError;
  if (axiosError.response?.data) {
    const backendError = axiosError.response.data as { code?: string; msg?: string };
    throw new Error(backendError.msg || "Request failed");
  }
  throw err;
}

export async function listIdentityRoles(): Promise<IdentityRolesData> {
  try {
    const response = await api.get<IdentityRolesData>("/identity/roles");
    return {
      roles: response.data.roles ?? [],
      can_create_role: response.data.can_create_role ?? false,
      can_update_role: response.data.can_update_role ?? false,
      can_delete_role: response.data.can_delete_role ?? false,
      can_assign_permissions: response.data.can_assign_permissions ?? false,
    };
  } catch (err) {
    return throwApiError(err);
  }
}

export async function createIdentityRole(name: string): Promise<IdentityRole> {
  try {
    const response = await api.post<IdentityRole>("/identity/roles", { name });
    return response.data;
  } catch (err) {
    return throwApiError(err);
  }
}

export async function updateIdentityRole(roleId: string, name: string): Promise<IdentityRole> {
  try {
    const response = await api.put<IdentityRole>(`/identity/roles/${encodeURIComponent(roleId)}`, { name });
    return response.data;
  } catch (err) {
    return throwApiError(err);
  }
}

export async function deleteIdentityRole(roleId: string): Promise<string> {
  try {
    await api.delete(`/identity/roles/${encodeURIComponent(roleId)}`);
    return roleId;
  } catch (err) {
    return throwApiError(err);
  }
}

export async function setIdentityRolePermissions(roleId: string, permissionIds: string[]): Promise<{ roleId: string; permissionIds: string[] }> {
  try {
    await api.put(`/identity/roles/${encodeURIComponent(roleId)}/permissions`, { permission_ids: permissionIds });
    return { roleId, permissionIds };
  } catch (err) {
    return throwApiError(err);
  }
}

