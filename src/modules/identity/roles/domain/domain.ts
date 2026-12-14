import { IdentityPermission } from "@/modules/identity/permissions/domain/domain";

export type { IdentityPermission } from "@/modules/identity/permissions/domain/domain";

export interface IdentityRole {
  id: string;
  name: string;
  permissions: IdentityPermission[];
}

export interface IdentityRolesData {
  roles: IdentityRole[];
  can_create_role: boolean;
  can_update_role: boolean;
  can_delete_role: boolean;
  can_assign_permissions: boolean;
}

export interface IdentityRoleInput {
  name: string;
}

export interface SetIdentityRolePermissionsInput {
  roleId: string;
  permissionIds: string[];
}
