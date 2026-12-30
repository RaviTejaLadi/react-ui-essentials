import * as React from "react";

let fallbackCounter = 0;

function nextFallbackId(prefix: string): string {
  fallbackCounter += 1;
  return `${prefix}-${fallbackCounter}`;
}

const nativeUseId = (React as unknown as { useId?: () => string }).useId;

export function useStableId(prefix = "rue"): string {
  if (typeof nativeUseId === "function") {
    const id = nativeUseId();
    return `${prefix}-${id.replace(/[:]/g, "")}`;
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [fallbackId] = React.useState(() => nextFallbackId(prefix));
  return fallbackId;
}
