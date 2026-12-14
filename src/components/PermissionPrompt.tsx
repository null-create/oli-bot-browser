import { ShieldAlert } from "lucide-react";
import { useApp } from "../context/AppContext";
import { PermissionDecision } from "../types";

const LABELS: Record<PermissionDecision, string> = {
  once: "allow once",
  session: "allow session",
  deny: "deny",
};

export function PermissionPrompt() {
  const { pendingPermission, respondPermission } = useApp();
  if (!pendingPermission) return null;

  const { description, options, timeout } = pendingPermission;

  return (
    <div className="border-b border-oli-warn bg-oli-elevated px-3 py-2">
      <div className="flex items-start gap-2">
        <ShieldAlert size={14} className="mt-0.5 shrink-0 text-oli-warn" />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-oli-warn">
            permission required
          </div>
          <div className="mt-1 whitespace-pre-wrap break-words text-xs text-oli-fg">
            {description}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => respondPermission(option)}
                className={`border px-2 py-0.5 text-[11px] font-bold ${
                  option === "deny"
                    ? "border-oli-line text-oli-muted hover:border-oli-danger hover:text-oli-danger"
                    : "border-oli-warn text-oli-warn hover:bg-oli-selected"
                }`}
              >
                {LABELS[option]}
              </button>
            ))}
            <span className="ml-auto text-[10px] text-oli-muted">
              auto-denies in {Math.round(timeout)}s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
