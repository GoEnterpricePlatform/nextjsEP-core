import { ModuleDashboardShell } from "@/modules/modules/components/ModuleDashboardShell";

export default function CommunicationModuleLayout({ children }: { children: React.ReactNode }) {
  return <ModuleDashboardShell moduleName="communication">{children}</ModuleDashboardShell>;
}
