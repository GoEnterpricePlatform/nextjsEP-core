import { createSlice } from "@reduxjs/toolkit";
import { initialState } from "./state";
import { listIdentityRolesThunk } from "./thunks/list";
import { createIdentityRoleThunk } from "./thunks/create";
import { updateIdentityRoleThunk } from "./thunks/update";
import { deleteIdentityRoleThunk } from "./thunks/delete";
import { setIdentityRolePermissionsThunk } from "./thunks/set_permissions";
import { listIdentityPermissionsThunk } from "./thunks/list_permissions";

const identityRolesSlice = createSlice({
  name: "identityRoles",
  initialState,
  reducers: {
    clearIdentityRolesError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(listIdentityRolesThunk.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(listIdentityRolesThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.roles = action.payload.roles;
        state.canCreateRole = action.payload.can_create_role;
        state.canUpdateRole = action.payload.can_update_role;
        state.canDeleteRole = action.payload.can_delete_role;
        state.canAssignPermissions = action.payload.can_assign_permissions;
      })
      .addCase(listIdentityRolesThunk.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as Error; })
      .addCase(listIdentityPermissionsThunk.pending, (state) => { state.isLoadingPermissions = true; state.error = null; })
      .addCase(listIdentityPermissionsThunk.fulfilled, (state, action) => { state.isLoadingPermissions = false; state.permissions = action.payload; })
      .addCase(listIdentityPermissionsThunk.rejected, (state, action) => { state.isLoadingPermissions = false; state.error = action.payload as Error; })
      .addCase(createIdentityRoleThunk.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(createIdentityRoleThunk.fulfilled, (state, action) => { state.isSaving = false; state.roles.push({ ...action.payload, permissions: action.payload.permissions ?? [] }); })
      .addCase(createIdentityRoleThunk.rejected, (state, action) => { state.isSaving = false; state.error = action.payload as Error; })
      .addCase(updateIdentityRoleThunk.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(updateIdentityRoleThunk.fulfilled, (state, action) => { state.isSaving = false; const index = state.roles.findIndex((role) => role.id === action.payload.id); if (index >= 0) state.roles[index] = { ...action.payload, permissions: action.payload.permissions ?? state.roles[index].permissions }; })
      .addCase(updateIdentityRoleThunk.rejected, (state, action) => { state.isSaving = false; state.error = action.payload as Error; })
      .addCase(deleteIdentityRoleThunk.pending, (state, action) => { state.deletingRoleId = action.meta.arg; state.error = null; })
      .addCase(deleteIdentityRoleThunk.fulfilled, (state, action) => { state.deletingRoleId = null; state.roles = state.roles.filter((role) => role.id !== action.payload); })
      .addCase(deleteIdentityRoleThunk.rejected, (state, action) => { state.deletingRoleId = null; state.error = action.payload as Error; })
      .addCase(setIdentityRolePermissionsThunk.pending, (state) => { state.isAssigningPermissions = true; state.error = null; })
      .addCase(setIdentityRolePermissionsThunk.fulfilled, (state, action) => { state.isAssigningPermissions = false; const role = state.roles.find((item) => item.id === action.payload.roleId); if (role) role.permissions = state.permissions.filter((permission) => action.payload.permissionIds.includes(permission.id)); })
      .addCase(setIdentityRolePermissionsThunk.rejected, (state, action) => { state.isAssigningPermissions = false; state.error = action.payload as Error; });
  },
});

export const { clearIdentityRolesError } = identityRolesSlice.actions;
export default identityRolesSlice.reducer;
