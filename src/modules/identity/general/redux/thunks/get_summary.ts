import { createAsyncThunk } from "@reduxjs/toolkit";
import { IdentityGeneralSummary } from "../../domain/domain";
import { getIdentityGeneralSummary } from "../../api/get_summary";

export const getIdentityGeneralSummaryThunk = createAsyncThunk<
  IdentityGeneralSummary,
  void
>("identityGeneral/getSummary", async (_, { rejectWithValue }) => {
  try {
    return await getIdentityGeneralSummary();
  } catch (err) {
    if (err instanceof Error) {
      return rejectWithValue({ message: err.message });
    }

    return rejectWithValue({ message: "Unexpected error occurred" });
  }
});
