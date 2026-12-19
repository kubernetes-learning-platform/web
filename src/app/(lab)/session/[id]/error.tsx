"use client";

import type { ErrorInfo } from "next/error";
import { ErrorScreen } from "@/components/error/ErrorScreen";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { unknownSessionText, unopenedTitle } from "./constants";
import { LabFrame } from "./LabFrame";

export default function SessionError({ error, retry }: ErrorInfo) {
  const refused = error instanceof ApiRequestError;

  return (
    <LabFrame view={null}>
      <ErrorScreen
        title={refused ? unopenedTitle : undefined}
        text={refused && error.status === 404 ? unknownSessionText : undefined}
        error={error}
        retry={retry}
      />
    </LabFrame>
  );
}
