import { createAsyncThunk } from "@reduxjs/toolkit";
import { IdentityUsersPage, IdentityUsersQuery } from "../../domain/domain";
import { listIdentityUsers } from "../../api/list";

export const listIdentityUsersThunk = createAsyncThunk<
  IdentityUsersPage,
  IdentityUsersQuery
>("identityUsers/list", async (query, { rejectWithValue }) => {
  try {
    return await listIdentityUsers(query);
  } catch (err) {
    if (err instanceof Error) {
      return rejectWithValue({ message: err.message });
    }

    return rejectWithValue({ message: "Unexpected error occurred" });
  }
});
