"use client";

import type { ErrorInfo } from "next/error";
import { ErrorScreen } from "@/components/error/ErrorScreen";
import { CenteredPage } from "@/components/page/CenteredPage";
import { SiteFrame } from "@/components/page/SiteFrame";

export default function AppError({ error, retry }: ErrorInfo) {
  return (
    <SiteFrame>
      <CenteredPage>
        <ErrorScreen error={error} retry={retry} />
      </CenteredPage>
    </SiteFrame>
  );
}
