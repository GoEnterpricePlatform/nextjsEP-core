import { AxiosError } from "axios";
import { api } from "@/shared/api/axios_client";
import { IdentityUsersPage, IdentityUsersQuery } from "../domain/domain";

export async function listIdentityUsers(
  query: IdentityUsersQuery,
): Promise<IdentityUsersPage> {
  try {
    const response = await api.get<IdentityUsersPage>("/identity/users", {
      params: query,
    });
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
