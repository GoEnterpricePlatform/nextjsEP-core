import { createSlice } from "@reduxjs/toolkit";

import { initialState } from "./state";
import { listIdentityUsersThunk } from "./thunks/list";
import { setIdentityUserActiveThunk } from "./thunks/set_active";
import { setIdentityUserRolesThunk } from "./thunks/set_roles";

const identityUsersSlice = createSlice({
  name: "identityUsers",
  initialState,
  reducers: {
    clearIdentityUsersError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(listIdentityUsersThunk.pending, (state) => {
        state.isListing = true;
        state.error = null;
      })
      .addCase(listIdentityUsersThunk.fulfilled, (state, action) => {
        state.isListing = false;
        state.data = action.payload;
      })
      .addCase(listIdentityUsersThunk.rejected, (state, action) => {
        state.isListing = false;
        state.error = action.payload as Error;
      })
      .addCase(setIdentityUserActiveThunk.pending, (state, action) => {
        state.updatingUserId = action.meta.arg.userId;
        state.error = null;
      })
      .addCase(setIdentityUserActiveThunk.fulfilled, (state) => {
        state.updatingUserId = null;
      })
      .addCase(setIdentityUserActiveThunk.rejected, (state, action) => {
        state.updatingUserId = null;
        state.error = action.payload as Error;
      })
      .addCase(setIdentityUserRolesThunk.pending, (state) => {
        state.isAssigningRoles = true;
        state.error = null;
      })
      .addCase(setIdentityUserRolesThunk.fulfilled, (state) => {
        state.isAssigningRoles = false;
      })
      .addCase(setIdentityUserRolesThunk.rejected, (state, action) => {
        state.isAssigningRoles = false;
        state.error = action.payload as Error;
      });
  },
});

export const { clearIdentityUsersError } = identityUsersSlice.actions;
export default identityUsersSlice.reducer;
