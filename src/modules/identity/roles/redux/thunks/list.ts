import { createAsyncThunk } from "@reduxjs/toolkit";
import { IdentityRolesData } from "../../domain/domain";
import { listIdentityRoles } from "../../api/roles";

export const listIdentityRolesThunk = createAsyncThunk<IdentityRolesData, void>("identityRoles/list", async (_, { rejectWithValue }) => {
  try {
    return await listIdentityRoles();
  } catch (err) {
    return rejectWithValue({ message: err instanceof Error ? err.message : "Unexpected error occurred" });
  }
});
