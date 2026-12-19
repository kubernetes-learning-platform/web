import type { AuthMethod } from "@kubernetes-learning-platform/contracts";
import type { MouseEvent } from "react";
import type { ApiError } from "@/lib/api/types";

export type SignInMethodsState =
  | { status: "loading" }
  | { status: "ready"; methods: AuthMethod[] }
  | { status: "failed"; error: ApiError };

export type SignInMethods = {
  state: SignInMethodsState;
  reloading: boolean;
  reload: () => Promise<void>;
};

export type ProviderId = "github" | "google";

export type LeavingPage = {
  leaving: ProviderId | null;
  leave: (event: MouseEvent, id: ProviderId) => void;
};

export type Provider = {
  id: ProviderId;
  method: AuthMethod;
  label: string;
};

export type LogoPath = { d: string; fill: string };

export type Logo = { viewBox: string; paths: LogoPath[] };

export type Refusal = { message: string; detail?: string };

export type ProviderButtonsProps = { providers: Provider[]; next: string };

export type ProviderLogoProps = { provider: ProviderId };

export type NameFormProps = { primary: boolean };
