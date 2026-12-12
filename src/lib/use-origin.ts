import { useSyncExternalStore } from "react";

const noop = () => () => {};
/** Site origin that is hydration-safe ("" on the server and during hydration). */
export function useOrigin() {
  return useSyncExternalStore(noop, () => window.location.origin, () => "");
}
