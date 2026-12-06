import type { CartLine as CartLineType } from "@/lib/types";

type CartLineProps = {
  line: CartLineType;
};

/** Placeholder cart line — quantity controls come later. */
export function CartLine({ line }: CartLineProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-3">
      <div>
        <p className="font-[family-name:var(--font-display)] text-foreground">
          {line.item.name}
        </p>
        <p className="text-sm text-muted">Qty {line.quantity}</p>
      </div>
      <p className="text-sm text-muted">${line.lineTotal.toFixed(2)}</p>
    </div>
  );
}
