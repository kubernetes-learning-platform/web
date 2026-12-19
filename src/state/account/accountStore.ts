import { LoginRequestSchema, UserSchema } from "@kubernetes-learning-platform/contracts";
import { create } from "zustand";
import { callApi } from "@/lib/api/callApi";
import { body } from "@/lib/api/utils";
import type { AccountStore } from "./types";

let checking: Promise<void> | null = null;

export const useAccountStore = create<AccountStore>()((set, get) => ({
  account: { status: "unknown" },

  check: () => {
    const { status } = get().account;
    if (status === "signedIn" || status === "signedOut") {
      return Promise.resolve();
    }

    checking ??= (async () => {
      try {
        set({ account: { status: "checking" } });
        const me = await callApi("GET", "/auth/me", UserSchema);
        if (me.ok) {
          set({ account: { status: "signedIn", user: me.value } });
        } else if (me.status === 401) {
          set({ account: { status: "signedOut" } });
        } else {
          set({ account: { status: "failed", error: me.error } });
        }
      } finally {
        checking = null;
      }
    })();
    return checking;
  },

  recheck: async () => {
    const me = await callApi("GET", "/auth/me", UserSchema);
    if (me.status === 401) {
      set({ account: { status: "signedOut" } });
    }
  },

  signIn: async (displayName) => {
    const result = await callApi("POST", "/auth/login", UserSchema, {
      body: body(LoginRequestSchema, { displayName }),
    });
    if (!result.ok) {
      return result.error;
    }

    set({ account: { status: "signedIn", user: result.value } });
    return null;
  },

  signOut: async () => {
    const result = await callApi("POST", "/auth/logout", null);
    if (!result.ok && result.status !== 401) {
      return result.error;
    }

    set({ account: { status: "signedOut" } });
    return null;
  },

  signedOut: () => set({ account: { status: "signedOut" } }),
}));
