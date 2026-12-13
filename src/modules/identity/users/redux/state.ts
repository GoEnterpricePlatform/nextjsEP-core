import { IdentityUsersPage } from "../domain/domain";

export interface IdentityUsersState {
  data: IdentityUsersPage | null;
  isListing: boolean;
  updatingUserId: string | null;
  isAssigningRoles: boolean;
  error: Error | null;
}

export const initialState: IdentityUsersState = {
  data: null,
  isListing: false,
  updatingUserId: null,
  isAssigningRoles: false,
  error: null,
};
