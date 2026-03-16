import { ShieldCheck, ShieldAlert, Activity } from "lucide-react";
import { cn } from "../lib/utils";

export function RiskScore({ score, isScanning }: { score: number | null, isScanning: boolean }) {
  if (isScanning) {
    return (
      <div className="bg-soot-card border border-soot-border rounded-xl p-6 flex flex-col items-center justify-center min-h-[200px]">
        <Activity className="w-8 h-8 text-soot-accent animate-pulse mb-4" />
        <p className="text-soot-muted font-mono animate-pulse">Analyzing wallet vectors...</p>
      </div>
    );
  }

  if (score === null) {
    return (
      <div className="bg-soot-card border border-soot-border rounded-xl p-6 flex flex-col items-center justify-center min-h-[200px] text-center">
        <ShieldCheck className="w-12 h-12 text-soot-muted mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-white mb-1">Ready to Scan</h3>
        <p className="text-sm text-soot-muted">Connect your wallet to analyze risk exposure.</p>
      </div>
    );
  }

  const isHighRisk = score > 70;
  const isMediumRisk = score > 30 && score <= 70;
  const isLowRisk = score <= 30;

  return (
    <div className="bg-soot-card border border-soot-border rounded-xl p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className={cn(
        "absolute -top-20 -right-20 w-40 h-40 blur-[80px] rounded-full opacity-20",
        isHighRisk ? "bg-soot-danger" : isMediumRisk ? "bg-soot-warning" : "bg-soot-accent"
      )} />
      
      <h3 className="text-sm font-medium text-soot-muted uppercase tracking-wider mb-6">Wallet Risk Score</h3>
      
      <div className="flex items-end gap-4 mb-6">
        <span className={cn(
          "text-6xl font-mono font-bold leading-none tracking-tighter",
          isHighRisk ? "text-soot-danger" : isMediumRisk ? "text-soot-warning" : "text-soot-accent"
        )}>
          {score}
        </span>
        <span className="text-soot-muted font-mono text-xl mb-1">/ 100</span>
      </div>
      
      <div className="space-y-2">
        <div className="h-2 w-full bg-soot-border rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full rounded-full transition-all duration-1000 ease-out",
              isHighRisk ? "bg-soot-danger" : isMediumRisk ? "bg-soot-warning" : "bg-soot-accent"
            )}
            style={{ width: `${score}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-mono text-soot-muted">
          <span>Safe (0-30)</span>
          <span>Warning (31-70)</span>
          <span>Critical (71-100)</span>
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-soot-border flex items-start gap-3">
        {isHighRisk ? (
          <ShieldAlert className="w-5 h-5 text-soot-danger shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-5 h-5 text-soot-accent shrink-0 mt-0.5" />
        )}
        <p className="text-sm text-soot-text">
          {isHighRisk 
            ? "Critical vulnerabilities detected. Immediate action recommended to secure your assets." 
            : isMediumRisk 
            ? "Some suspicious activity found. Review your approvals and tokens."
            : "Your wallet is secure. No major threats detected."}
        </p>
      </div>
    </div>
  );
}
