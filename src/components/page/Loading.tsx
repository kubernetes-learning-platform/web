import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";

export function Loading() {
  return (
    <Stack sx={{ alignItems: "center", py: 6, color: "text.hint" }}>
      <CircularProgress aria-label="Loading" color="inherit" size={24} />
    </Stack>
  );
}
