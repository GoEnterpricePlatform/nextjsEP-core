import { ModuleDashboardShell } from "@/modules/modules/components/ModuleDashboardShell";

export default function CatalogModuleLayout({ children }: { children: React.ReactNode }) {
  return <ModuleDashboardShell moduleName="catalog">{children}</ModuleDashboardShell>;
}
