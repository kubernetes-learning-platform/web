import type { AuthMethod } from "@kubernetes-learning-platform/contracts";
import type { MouseEvent } from "react";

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

export type NameFormProps = { primary: boolean; signedIn: boolean };

export type NameFormState = { name: string; error: string | null };
