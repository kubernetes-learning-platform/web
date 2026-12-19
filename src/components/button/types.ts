import type { ButtonProps } from "@mui/material/Button";
import type { ElementType } from "react";

export type WaitingButtonProps = Omit<ButtonProps, "loading" | "loadingIndicator" | "sx"> & {
  waiting: boolean;
  component?: ElementType;
};
