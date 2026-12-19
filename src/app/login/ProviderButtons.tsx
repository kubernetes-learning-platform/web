import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { WaitingButton } from "@/components/button/WaitingButton";
import { providerHint } from "./constants";
import { useLeavingPage } from "./hooks/useLeavingPage";
import { ProviderLogo } from "./ProviderLogo";
import type { ProviderButtonsProps } from "./types";
import { providerPath } from "./utils";

export function ProviderButtons({ providers, next }: ProviderButtonsProps) {
  const { leaving, leave } = useLeavingPage();
  return (
    <Stack spacing={2}>
      <Stack spacing={1.25}>
        {providers.map(({ id, label }, index) => (
          <WaitingButton
            key={id}
            component="a"
            href={providerPath(id, next)}
            variant="contained"
            color={index === 0 ? "primary" : "secondary"}
            size="large"
            waiting={leaving === id}
            disabled={leaving !== null}
            onClick={(event) => leave(event, id)}
            startIcon={<ProviderLogo provider={id} />}
          >
            {label}
          </WaitingButton>
        ))}
      </Stack>
      <Typography variant="body2" color="textHint">
        {providerHint}
      </Typography>
    </Stack>
  );
}
