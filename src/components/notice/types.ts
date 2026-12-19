import type { AlertProps } from "@mui/material/Alert";

export type NoticeSeverity = "info" | "success" | "warning" | "error";

export type NoticeProps = Pick<AlertProps, "action" | "children" | "onClose"> & {
  severity: NoticeSeverity;
  detail?: string;
};
