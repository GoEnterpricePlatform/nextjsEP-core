import { createAsyncThunk } from "@reduxjs/toolkit";
import { IdentityPermission } from "@/modules/identity/permissions/domain/domain";
import { listIdentityPermissions } from "@/modules/identity/permissions/api/permissions";

export const listIdentityPermissionsThunk = createAsyncThunk<IdentityPermission[]>("identityPermissions/list", async (_, { rejectWithValue }) => {
  try {
    return await listIdentityPermissions();
  } catch (err) {
    return rejectWithValue({ message: err instanceof Error ? err.message : "Unexpected error occurred" });
  }
});
