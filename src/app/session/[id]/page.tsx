import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireSignIn } from "@/components/account/RequireSignIn";
import { Loading } from "@/components/page/Loading";
import { SessionScreen } from "./SessionScreen";

export const metadata: Metadata = { title: "Lab" };

export default function SessionPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RequireSignIn>
        <SessionScreen />
      </RequireSignIn>
    </Suspense>
  );
}
