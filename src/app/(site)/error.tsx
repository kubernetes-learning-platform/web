"use client";

import type { ErrorInfo } from "next/error";
import { ErrorScreen } from "@/components/error/ErrorScreen";
import { CenteredPage } from "@/components/page/CenteredPage";

export default function SiteError({ error, retry }: ErrorInfo) {
  return (
    <CenteredPage>
      <ErrorScreen error={error} retry={retry} />
    </CenteredPage>
  );
}
