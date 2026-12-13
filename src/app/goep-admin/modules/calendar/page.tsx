import { ModulePageContent } from "@/modules/modules/components/ModulePageContent";
import { ModuleSimpleShell } from "@/modules/modules/components/ModuleDashboardShell";

export default function CalendarModulePage() {
  return (
    <ModuleSimpleShell>
      <ModulePageContent moduleName="calendar" />
    </ModuleSimpleShell>
  );
}
