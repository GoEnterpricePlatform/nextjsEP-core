import { ModulePageContent } from "@/modules/modules/components/ModulePageContent";

export default async function CommunicationModuleSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  return <ModulePageContent moduleName="communication" section={section.join("/")} />;
}
