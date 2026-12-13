import { ModulePageContent } from "@/modules/modules/components/ModulePageContent";

export default async function BillingModuleSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  return <ModulePageContent moduleName="billing" section={section.join("/")} />;
}
