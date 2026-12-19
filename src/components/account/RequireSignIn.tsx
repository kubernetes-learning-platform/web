import { DataBoundary } from "@/components/data/DataBoundary";
import { SignedIn } from "./SignedIn";
import type { RequireSignInProps } from "./types";

export function RequireSignIn({ inset, children }: RequireSignInProps) {
  return (
    <DataBoundary inset={inset}>
      <SignedIn>{children}</SignedIn>
    </DataBoundary>
  );
}
