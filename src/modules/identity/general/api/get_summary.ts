import { AxiosError } from "axios";
import { api } from "@/shared/api/axios_client";
import { IdentityGeneralSummary } from "../domain/domain";

export async function getIdentityGeneralSummary(): Promise<IdentityGeneralSummary> {
  try {
    const response = await api.get<IdentityGeneralSummary>("/identity/general");
    return response.data;
  } catch (err) {
    const axiosError = err as AxiosError;

    if (axiosError.response?.data) {
      const backendError = axiosError.response.data as {
        code: string;
        msg: string;
      };
      throw new Error(backendError.msg);
    }
    throw err;
  }
}
