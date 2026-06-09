import type { ReactNode } from "react";
import type { AppModuleId } from "../config/modules";
import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  activeModuleId: AppModuleId;
  children: ReactNode;
  onSelectModule: (moduleId: AppModuleId) => void;
}

export function AppLayout({
  activeModuleId,
  children,
  onSelectModule,
}: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <Sidebar
        activeModuleId={activeModuleId}
        onSelectModule={onSelectModule}
      />
      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        {children}
      </main>
    </div>
  );
}
