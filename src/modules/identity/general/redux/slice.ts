import { createSlice } from "@reduxjs/toolkit";

import { initialState } from "./state";
import { getIdentityGeneralSummaryThunk } from "./thunks/get_summary";

const identityGeneralSlice = createSlice({
  name: "identityGeneral",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getIdentityGeneralSummaryThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getIdentityGeneralSummaryThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.summary = action.payload;
      })
      .addCase(getIdentityGeneralSummaryThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as Error;
      });
  },
});

export default identityGeneralSlice.reducer;
