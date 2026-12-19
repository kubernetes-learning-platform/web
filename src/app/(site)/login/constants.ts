import { AuthMethod } from "@kubernetes-learning-platform/contracts";
import { googleColors } from "@/theme/constants";
import type { Logo, NameFormState, Provider, ProviderId, Refusal } from "./types";

export const providers: Provider[] = [
  { id: "github", method: AuthMethod.GITHUB, label: "Continue with GitHub" },
  { id: "google", method: AuthMethod.GOOGLE, label: "Continue with Google" },
];

export const logos: Record<ProviderId, Logo> = {
  github: {
    viewBox: "0 0 16 16",
    paths: [
      {
        d: "M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656",
        fill: "currentColor",
      },
    ],
  },
  google: {
    viewBox: "0 0 48 48",
    paths: [
      {
        d: "M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z",
        fill: googleColors.red,
      },
      {
        d: "M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z",
        fill: googleColors.blue,
      },
      {
        d: "M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z",
        fill: googleColors.yellow,
      },
      {
        d: "M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z",
        fill: googleColors.green,
      },
    ],
  },
};

export const signInFailed = "Sign-in didn’t complete. Try again.";

export const refusals: ReadonlyMap<string | null, Refusal> = new Map([
  [
    "not_allowed",
    {
      message: "This account doesn’t have access to this lab.",
      detail:
        "Sign in with your other account, or ask the lab’s instructor to add your email address.",
    },
  ],
  ["failed", { message: signInFailed }],
]);

export const siteOrigin = "http://kubelab.invalid";

export const providerHint = "Access is limited to accounts the instructor has added.";

export const noMethods = "Sign-in isn’t set up on this server.";

export const emptyNameForm: NameFormState = { name: "", error: null };

export const maxNameLength = 40;

export const nameInputId = "sign-in-name";

export const nameHintId = "sign-in-name-hint";

export const nameHint = "Local development only. No password or account needed.";
