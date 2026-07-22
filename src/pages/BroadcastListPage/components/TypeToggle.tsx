import type { BroadcastType } from "../../../lib/ecomm/client";

interface TypeToggleProps {
  value: BroadcastType;
  onChange: (type: BroadcastType) => void;
}

export function TypeToggle({ value, onChange }: TypeToggleProps) {
  return (
    <div role="group" aria-label="방송 유형" className="type-toggle">
      <button
        type="button"
        className="type-toggle__tab"
        data-testid="type-toggle-lb"
        aria-pressed={value === "lb"}
        onClick={() => onChange("lb")}
      >
        라방
      </button>
      <button
        type="button"
        className="type-toggle__tab"
        data-testid="type-toggle-hs"
        aria-pressed={value === "hs"}
        onClick={() => onChange("hs")}
      >
        홈쇼핑
      </button>
    </div>
  );
}
