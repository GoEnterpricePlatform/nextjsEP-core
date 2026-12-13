import { ModuleDashboardShell } from "@/modules/modules/components/ModuleDashboardShell";

export default function IdentityModuleLayout({ children }: { children: React.ReactNode }) {
  return <ModuleDashboardShell moduleName="identity">{children}</ModuleDashboardShell>;
}
