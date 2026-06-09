import { useState } from "react";
import { AppLayout } from "../layouts/AppLayout";
import { CertificationFeePage } from "../modules/certification-fee";
import type { AppModuleId } from "../config/modules";

export function App() {
  const [activeModuleId, setActiveModuleId] =
    useState<AppModuleId>("certification-fee");

  return (
    <AppLayout
      activeModuleId={activeModuleId}
      onSelectModule={setActiveModuleId}
    >
      <CertificationFeePage />
    </AppLayout>
  );
}
