import { createAsyncThunk } from "@reduxjs/toolkit";
import { SetIdentityRolePermissionsInput } from "../../domain/domain";
import { setIdentityRolePermissions } from "../../api/roles";

export const setIdentityRolePermissionsThunk = createAsyncThunk("identityRoles/setPermissions", async ({ roleId, permissionIds }: SetIdentityRolePermissionsInput, { rejectWithValue }) => {
  try { return await setIdentityRolePermissions(roleId, permissionIds); }
  catch (err) { return rejectWithValue({ message: err instanceof Error ? err.message : "Unexpected error occurred" }); }
});
