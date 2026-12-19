import Button from "@mui/material/Button";
import type { ErrorInfo } from "next/error";
import { tryAgainLabel } from "@/components/error/constants";
import { useRetry } from "@/components/error/hooks/useRetry";
import { errorText } from "@/components/error/utils";
import { Notice } from "@/components/notice/Notice";

export function DataNotice({ error, retry }: ErrorInfo) {
  const onRetry = useRetry(retry);

  return (
    <Notice
      severity="error"
      action={
        <Button size="small" onClick={onRetry}>
          {tryAgainLabel}
        </Button>
      }
    >
      {errorText(error)}
    </Notice>
  );
}
