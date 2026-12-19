import type { ReactNode } from "react";

export type DataFrameProps = {
  inset: boolean;
};

export type DataBoundaryProps = {
  inset?: boolean;
  children: ReactNode;
};
