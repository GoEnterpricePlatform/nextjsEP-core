import { ModuleDashboardShell } from "@/modules/modules/components/ModuleDashboardShell";

export default function BillingModuleLayout({ children }: { children: React.ReactNode }) {
  return <ModuleDashboardShell moduleName="billing">{children}</ModuleDashboardShell>;
}
