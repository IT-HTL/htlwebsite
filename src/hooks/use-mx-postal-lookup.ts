/**
 * Lookup de C.P. MX al completar 5 dígitos (inmediato, sin debounce).
 */

"use client";

import { useEffect, useRef, useState } from "react";

import { lookupMxPostalCode } from "@/lib/mx-fiscal-address";

export type MxPostalLookupStatus = "idle" | "loading" | "found" | "manual";

export type MxPostalFoundPayload = {
  state: string;
  municipality: string;
  neighborhoods: string[];
};

export function useMxPostalLookup(
  postalCode: string,
  onFound: (payload: MxPostalFoundPayload) => void,
) {
  const [status, setStatus] = useState<MxPostalLookupStatus>("idle");
  const [neighborhoods, setNeighborhoods] = useState<string[]>([]);
  const seqRef = useRef(0);
  const onFoundRef = useRef(onFound);
  onFoundRef.current = onFound;

  useEffect(() => {
    const cp = postalCode.replace(/\D/g, "");
    if (cp.length !== 5) {
      setStatus("idle");
      setNeighborhoods([]);
      return;
    }

    const seq = ++seqRef.current;
    setStatus("loading");
    void (async () => {
      const result = await lookupMxPostalCode(cp);
      if (seq !== seqRef.current) return;
      if (!result.found) {
        setStatus("manual");
        setNeighborhoods([]);
        return;
      }
      const nextNeighborhoods = result.neighborhoods ?? [];
      setNeighborhoods(nextNeighborhoods);
      onFoundRef.current({
        state: result.state ?? "",
        municipality: result.municipality ?? "",
        neighborhoods: nextNeighborhoods,
      });
      setStatus("found");
    })();
  }, [postalCode]);

  return { status, neighborhoods };
}
