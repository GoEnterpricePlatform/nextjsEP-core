import { IdentityGeneralSummary } from "../domain/domain";

export interface IdentityGeneralState {
  summary: IdentityGeneralSummary | null;
  isLoading: boolean;
  error: Error | null;
}

export const initialState: IdentityGeneralState = {
  summary: null,
  isLoading: false,
  error: null,
};
