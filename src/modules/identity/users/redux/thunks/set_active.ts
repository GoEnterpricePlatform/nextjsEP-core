import { createAsyncThunk } from "@reduxjs/toolkit";
import { setIdentityUserActive } from "../../api/set_active";

interface SetActivePayload {
  userId: string;
  active: boolean;
}

export const setIdentityUserActiveThunk = createAsyncThunk<
  SetActivePayload,
  SetActivePayload
>("identityUsers/setActive", async (payload, { rejectWithValue }) => {
  try {
    await setIdentityUserActive(payload.userId, payload.active);
    return payload;
  } catch (err) {
    if (err instanceof Error) {
      return rejectWithValue({ message: err.message });
    }

    return rejectWithValue({ message: "Unexpected error occurred" });
  }
});
