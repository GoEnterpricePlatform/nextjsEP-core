import { ModulePortal } from "@/modules/modules/components/ModulePortal";

export default function GoepAdminLayout({ children }: { children: React.ReactNode }) {
  return <ModulePortal>{children}</ModulePortal>;
}
