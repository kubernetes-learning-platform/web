import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { SessionOverview } from "@/components/session/SessionOverview";

export const metadata: Metadata = { title: "Lab" };

export default function SessionPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SessionOverview />
    </Suspense>
  );
}
