import { IdentityRole } from "../domain/domain";
import { IdentityPermission } from "@/modules/identity/permissions/domain/domain";

export interface IdentityRolesState {
  roles: IdentityRole[];
  permissions: IdentityPermission[];
  canCreateRole: boolean;
  canUpdateRole: boolean;
  canDeleteRole: boolean;
  canAssignPermissions: boolean;
  isLoading: boolean;
  isLoadingPermissions: boolean;
  isSaving: boolean;
  deletingRoleId: string | null;
  isAssigningPermissions: boolean;
  error: Error | null;
}

export const initialState: IdentityRolesState = {
  roles: [],
  permissions: [],
  canCreateRole: false,
  canUpdateRole: false,
  canDeleteRole: false,
  canAssignPermissions: false,
  isLoading: false,
  isLoadingPermissions: false,
  isSaving: false,
  deletingRoleId: null,
  isAssigningPermissions: false,
  error: null,
};
