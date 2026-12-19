import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { DataBoundary } from "@/components/data/DataBoundary";
import { CenteredPage } from "@/components/page/CenteredPage";
import { SignIn } from "./SignIn";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <CenteredPage>
      <Typography variant="h1" sx={{ fontSize: "2.125rem", lineHeight: "2.5rem" }}>
        Your own Kubernetes cluster, in the browser
      </Typography>
      <Typography variant="subtitle1" color="textSecondary" sx={{ pb: 2 }}>
        Three nodes, a terminal and a live diagram of every change you make. The cluster is yours
        for one session and is deleted when it ends.
      </Typography>
      <DataBoundary>
        <SignIn />
      </DataBoundary>
    </CenteredPage>
  );
}
