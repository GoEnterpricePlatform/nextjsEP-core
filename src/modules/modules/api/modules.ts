import { api } from "@/shared/api/axios_client";
import { ModuleSummary } from "../domain/module";

export async function listModules(): Promise<ModuleSummary[]> {
  const response = await api.get<ModuleSummary[]>("/goep-admin/modules");
  return response.data;
}

export async function getModule(name: string): Promise<ModuleSummary> {
  const response = await api.get<ModuleSummary>(
    `/goep-admin/modules/${encodeURIComponent(name)}`,
  );
  return response.data;
}

export function moduleIconURL(path?: string): string | undefined {
  if (!path) return undefined;
  const apiBase = process.env.NEXT_PUBLIC_API_BASE;
  if (!apiBase) return path;

  try {
    const backendOrigin = apiBase.replace(/\/api\/v1\/?$/, "");
    return new URL(path, `${backendOrigin}/`).toString();
  } catch {
    return path;
  }
}
