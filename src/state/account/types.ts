import type { User } from "@kubernetes-learning-platform/contracts";
import type { ApiError } from "@/lib/api/types";

export type Account =
  | { status: "unknown" }
  | { status: "checking" }
  | { status: "signedIn"; user: User }
  | { status: "signedOut" }
  | { status: "failed"; error: ApiError };

export type AccountStore = {
  account: Account;
  check: () => Promise<void>;
  recheck: () => Promise<void>;
  signIn: (displayName: string) => Promise<ApiError | null>;
  signOut: () => Promise<ApiError | null>;
  signedOut: () => void;
};
