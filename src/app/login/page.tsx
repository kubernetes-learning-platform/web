import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CenteredPage } from "@/components/page/CenteredPage";
import { Loading } from "@/components/page/Loading";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <CenteredPage>
      <Typography variant="h1" sx={{ fontSize: "2.125rem", lineHeight: "2.5rem" }}>
        A real Kubernetes cluster, in your browser
      </Typography>
      <Typography variant="subtitle1" color="textSecondary" sx={{ pb: 2 }}>
        Three nodes, a terminal and a live diagram of everything you change. It is yours for one
        session, then it is deleted.
      </Typography>
      <Suspense fallback={<Loading />}>
        <LoginForm />
      </Suspense>
    </CenteredPage>
  );
}
