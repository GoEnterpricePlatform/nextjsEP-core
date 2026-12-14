import { AxiosError } from "axios";
import { api } from "@/shared/api/axios_client";
import { IdentityPermissionsData } from "../domain/domain";

export async function listIdentityPermissions() {
  try {
    const response = await api.get<IdentityPermissionsData>("/identity/permissions");
    return response.data.permissions ?? [];
  } catch (err) {
    const axiosError = err as AxiosError;
    if (axiosError.response?.data) {
      const backendError = axiosError.response.data as { msg?: string };
      throw new Error(backendError.msg || "Request failed");
    }
    throw err;
  }
}
