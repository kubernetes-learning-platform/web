import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/page/Loading";
import { LabFrame } from "./LabFrame";
import { SessionScreen } from "./SessionScreen";
import type { SessionScreenProps } from "./types";

export const metadata: Metadata = { title: "Lab" };

export const instant = false;

export default function SessionPage({ params }: SessionScreenProps) {
  return (
    <Suspense
      fallback={
        <LabFrame view={null}>
          <Loading />
        </LabFrame>
      }
    >
      <SessionScreen params={params} />
    </Suspense>
  );
}
