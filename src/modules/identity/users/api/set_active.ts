import { AxiosError } from "axios";
import { api } from "@/shared/api/axios_client";

export async function setIdentityUserActive(
  userId: string,
  active: boolean,
): Promise<void> {
  try {
    await api.patch(`/identity/users/${encodeURIComponent(userId)}/status`, {
      active,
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
