import Typography from "@mui/material/Typography";
import { CenteredPage } from "@/components/page/CenteredPage";

export default function HomePage() {
  return (
    <CenteredPage>
      <Typography variant="h1">A real Kubernetes cluster, in your browser</Typography>
      <Typography variant="subtitle1" color="textSecondary">
        Three nodes, a terminal and a live diagram of everything you change.
      </Typography>
    </CenteredPage>
  );
}
