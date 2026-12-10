import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

export default function Home() {
  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        kubernetes-learning
      </Typography>
      <Typography color="text.secondary">
        A live Kubernetes lab with an optional AI helper.
      </Typography>
    </Container>
  );
}
