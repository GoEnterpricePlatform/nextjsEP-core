import { createAsyncThunk } from "@reduxjs/toolkit";
import { IdentityRoleInput } from "../../domain/domain";
import { updateIdentityRole } from "../../api/roles";

export const updateIdentityRoleThunk = createAsyncThunk("identityRoles/update", async ({ roleId, name }: IdentityRoleInput & { roleId: string }, { rejectWithValue }) => {
  try { return await updateIdentityRole(roleId, name); }
  catch (err) { return rejectWithValue({ message: err instanceof Error ? err.message : "Unexpected error occurred" }); }
});
