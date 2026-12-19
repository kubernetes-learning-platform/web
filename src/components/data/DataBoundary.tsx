"use client";

import { Suspense } from "react";
import { Loading } from "@/components/page/Loading";
import { DataErrorBoundary } from "./DataErrorBoundary";
import { useInBrowser } from "./hooks/useInBrowser";
import type { DataBoundaryProps } from "./types";

export function DataBoundary({ inset = false, children }: DataBoundaryProps) {
  const inBrowser = useInBrowser();
  if (!inBrowser) {
    return <Loading />;
  }

  return (
    <DataErrorBoundary inset={inset}>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </DataErrorBoundary>
  );
}
