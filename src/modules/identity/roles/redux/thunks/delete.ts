import { createAsyncThunk } from "@reduxjs/toolkit";
import { deleteIdentityRole } from "../../api/roles";

export const deleteIdentityRoleThunk = createAsyncThunk<string, string>("identityRoles/delete", async (roleId, { rejectWithValue }) => {
  try { return await deleteIdentityRole(roleId); }
  catch (err) { return rejectWithValue({ message: err instanceof Error ? err.message : "Unexpected error occurred" }); }
});
