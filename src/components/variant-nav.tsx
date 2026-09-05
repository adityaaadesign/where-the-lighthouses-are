import { Button } from "@/components/ui/button";

const VERSIONS = [
  { n: 0, href: "/", label: "0" },
  { n: 1, href: "/v1", label: "1" },
  { n: 2, href: "/v2", label: "2" },
  { n: 3, href: "/v3", label: "3" },
  { n: 4, href: "/v4", label: "4" },
  { n: 5, href: "/v5", label: "5" },
];

/** Review-only: flip between structural directions without typing URLs. */
export function VariantNav({ current }: { current: number }) {
  return (
    <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-black/70 p-1.5 pl-3.5 backdrop-blur-xl">
      <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
        Version
      </span>
      {VERSIONS.map((v) => (
        <Button
          key={v.href}
          size="sm"
          variant={v.n === current ? "default" : "ghost"}
          nativeButton={false}
          render={<a href={v.href} />}
          className="size-7 rounded-full p-0 font-mono text-[11px] font-normal"
        >
          {v.label}
        </Button>
      ))}
    </div>
  );
}
