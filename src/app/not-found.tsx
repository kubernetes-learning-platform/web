import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { CenteredPage } from "@/components/page/CenteredPage";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFoundPage() {
  return (
    <CenteredPage>
      <Typography variant="h2" component="h1">
        There is nothing here
      </Typography>
      <Typography color="textSecondary">
        The address may be mistyped, or the page may be gone.
      </Typography>
      <Button href="/" variant="contained" sx={{ alignSelf: "flex-start" }}>
        Back to home
      </Button>
    </CenteredPage>
  );
}
