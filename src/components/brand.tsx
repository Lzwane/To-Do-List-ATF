import logo from "@/assets/logo.webp";
import { cn } from "@/lib/utils";

export function Brand({ className, large = false }: { className?: string; large?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <img
        src={logo}
        alt=""
        width={400}
        height={400}
        fetchPriority="high"
        className={large ? "size-16" : "size-10"}
      />
      <span
        className={cn(
          "font-display font-extrabold tracking-tight whitespace-nowrap text-navy",
          large ? "text-2xl" : "text-lg",
        )}
      >
        Dent-ED AI
      </span>
    </span>
  );
}

export function LoadingScreen() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <img src={logo} alt="" width={400} height={400} className="size-20 animate-pulse" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
