import { AxiosError } from "axios";
import { api } from "@/shared/api/axios_client";

export async function setIdentityUserRoles(
  userId: string,
  roleIds: string[],
): Promise<void> {
  try {
    await api.put(`/identity/users/${encodeURIComponent(userId)}/roles`, {
      role_ids: roleIds,
    });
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
