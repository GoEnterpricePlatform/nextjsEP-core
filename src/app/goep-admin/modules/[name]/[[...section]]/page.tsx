"use client";

import { useParams } from "next/navigation";
import { ModulePageContent } from "@/modules/modules/components/ModulePageContent";
import { ModuleSimpleShell } from "@/modules/modules/components/ModuleDashboardShell";

export default function ModulePage() {
  const params = useParams<{ name: string; section?: string[] }>();
  const name = Array.isArray(params.name) ? params.name[0] : params.name;
  const section = params.section?.join("/") ?? "";
  return (
    <ModuleSimpleShell>
      <ModulePageContent moduleName={name} section={section} />
    </ModuleSimpleShell>
  );
}
