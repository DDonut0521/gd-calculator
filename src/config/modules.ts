export type AppModuleId =
  | "certification-fee"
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
    label: "認證費用",
    status: "available",
  },
  {
    id: "green-material",
    label: "綠建材",
    status: "planned",
  },
  {
    id: "lpd",
    label: "LPD",
    status: "planned",
  },
  {
    id: "voc",
    label: "VOC",
    status: "planned",
  },
];
