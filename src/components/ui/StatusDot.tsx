export type StatusType = "ok" | "warn" | "critical" | "disconnected";

export function StatusDot({ status }: { status: StatusType }) {
  const getBgClass = () => {
    switch (status) {
      case "ok": return "bg-status-ok";
      case "warn": return "bg-status-warn animate-pulse";
      case "critical": return "bg-status-critical";
      case "disconnected": return "bg-text-muted";
    }
  };

  return (
    <div className="relative flex items-center justify-center w-3 h-3" aria-label={`Status: ${status}`}>
      {status === "ok" && (
        <span className="absolute w-full h-full rounded-full bg-status-ok opacity-75 animate-pulse-dot" />
      )}
      <span className={`relative w-2 h-2 rounded-full ${getBgClass()}`} />
    </div>
  );
}
