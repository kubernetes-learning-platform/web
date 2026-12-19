import type { ReactNode } from "react";

export type RequireSignInProps = {
  inset?: boolean;
  children: ReactNode;
};

export type SignedInProps = {
  children: ReactNode;
};
