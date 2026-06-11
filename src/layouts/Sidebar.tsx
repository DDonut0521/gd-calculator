import { appModules, type AppModuleId } from "../config/modules";

interface SidebarProps {
  activeModuleId: AppModuleId;
  onSelectModule: (moduleId: AppModuleId) => void;
}

export function Sidebar({ activeModuleId, onSelectModule }: SidebarProps) {
  return (
    <aside className="border-b border-gray-200 bg-white px-4 py-4 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r lg:px-5">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
          GD Calculator
        </p>
        <h1 className="mt-2 text-xl font-semibold text-gray-950">GD 小工具</h1>
      </div>

      <nav className="grid gap-2" aria-label="功能模組">
        {appModules.map((module) => {
          const isActive = module.id === activeModuleId;
          const isAvailable = module.status === "available";

          return (
            <button
              className={`flex min-h-12 items-center justify-between rounded-lg border px-3 text-left text-sm font-medium transition ${
                isActive
                  ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                  : "border-gray-200 bg-white text-gray-700"
              } ${isAvailable ? "hover:border-emerald-500" : "cursor-not-allowed opacity-55"}`}
              disabled={!isAvailable}
              key={module.id}
              onClick={() => onSelectModule(module.id)}
              type="button"
            >
              <span className="min-w-0 pr-2">{module.label}</span>
              <span className="shrink-0 text-xs font-medium text-gray-500">
                {isAvailable ? "啟用中" : "未啟用"}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
