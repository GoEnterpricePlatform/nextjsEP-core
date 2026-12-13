import { createAsyncThunk } from "@reduxjs/toolkit";
import { setIdentityUserRoles } from "../../api/set_roles";

interface SetRolesPayload {
  userId: string;
  roleIds: string[];
}

export const setIdentityUserRolesThunk = createAsyncThunk<
  SetRolesPayload,
  SetRolesPayload
>("identityUsers/setRoles", async (payload, { rejectWithValue }) => {
  try {
    await setIdentityUserRoles(payload.userId, payload.roleIds);
    return payload;
  } catch (err) {
    if (err instanceof Error) {
      return rejectWithValue({ message: err.message });
    }

    return rejectWithValue({ message: "Unexpected error occurred" });
  }
});
