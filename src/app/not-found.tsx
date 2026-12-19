import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { homeLabel } from "@/components/error/constants";
import { CenteredPage } from "@/components/page/CenteredPage";
import { SiteFrame } from "@/components/page/SiteFrame";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFoundPage() {
  return (
    <SiteFrame>
      <CenteredPage>
        <Typography variant="h2" component="h1">
          This page doesn’t exist
        </Typography>
        <Typography color="textSecondary">
          The address may be mistyped, or the page was removed.
        </Typography>
        <Button href="/" variant="contained" sx={{ alignSelf: "flex-start" }}>
          {homeLabel}
        </Button>
      </CenteredPage>
    </SiteFrame>
  );
}
