export type AppModuleId =
  | "certification-fee"
  | "pdf-area-estimation"
  | "green-material"
  | "lpd"
  | "voc";

export type ModuleStatus = "available" | "planned";

export interface AppModuleDefinition {
  id: AppModuleId;
  label: string;
  status: ModuleStatus;
}

export const appModules: AppModuleDefinition[] = [
  {
    id: "certification-fee",
    label: "GD綠裝修認證費用試算",
    status: "available",
  },
  {
    id: "pdf-area-estimation",
    label: "室內面積估算",
    status: "planned",
  },
  {
    id: "green-material",
    label: "綠建材使用率計算",
    status: "planned",
  },
  {
    id: "lpd",
    label: "LPD計算",
    status: "planned",
  },
  {
    id: "voc",
    label: "VOC計算",
    status: "planned",
  },
];
