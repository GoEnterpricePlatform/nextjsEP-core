import { createAsyncThunk } from "@reduxjs/toolkit";
import { IdentityRole } from "../../domain/domain";
import { createIdentityRole } from "../../api/roles";

export const createIdentityRoleThunk = createAsyncThunk<IdentityRole, string>("identityRoles/create", async (name, { rejectWithValue }) => {
  try { return await createIdentityRole(name); }
  catch (err) { return rejectWithValue({ message: err instanceof Error ? err.message : "Unexpected error occurred" }); }
});
