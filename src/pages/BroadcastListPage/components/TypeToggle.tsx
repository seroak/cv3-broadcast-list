import type { BroadcastType } from "../../../lib/ecomm/client";

interface TypeToggleProps {
  value: BroadcastType;
  onChange: (type: BroadcastType) => void;
}

export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <div role="tablist" aria-label="방송 유형">
      <button
        type="button"
        role="tab"
        data-testid="type-toggle-lb"
        aria-selected={value === "lb"}
        onClick={() => onChange("lb")}
      >
        라이브 방송
      </button>
      <button
        type="button"
        role="tab"
        data-testid="type-toggle-hs"
        aria-selected={value === "hs"}
        onClick={() => onChange("hs")}
      >
        홈쇼핑
      </button>
    </div>
  );
}
