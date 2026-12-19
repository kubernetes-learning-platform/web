import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import OutlinedInput from "@mui/material/OutlinedInput";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { type FormEvent, useState } from "react";
import { WaitingButton } from "@/components/button/WaitingButton";
import { useAccountStore } from "@/state/account/accountStore";
import { maxNameLength, nameHint, nameHintId, nameInputId } from "./constants";
import type { NameFormProps } from "./types";

export function NameForm({ primary }: NameFormProps) {
  const signIn = useAccountStore((store) => store.signIn);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const refusal = await signIn(name);
    if (refusal) {
      setError(refusal.message);
      setPending(false);
    }
  }

  return (
    <Stack component="form" onSubmit={submit} noValidate spacing={2}>
      <FormControl fullWidth error={error !== null} disabled={pending} sx={{ gap: 1.25 }}>
        <Typography
          component="label"
          htmlFor={nameInputId}
          variant="body2"
          color="textSecondary"
          sx={{ fontWeight: 500 }}
        >
          Name
        </Typography>
        <OutlinedInput
          id={nameInputId}
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby={nameHintId}
          slotProps={{ input: { maxLength: maxNameLength } }}
        />
        <FormHelperText id={nameHintId}>{error ?? nameHint}</FormHelperText>
      </FormControl>
      <WaitingButton
        type="submit"
        variant="contained"
        color={primary ? "primary" : "secondary"}
        size="large"
        waiting={pending}
      >
        Sign in
      </WaitingButton>
    </Stack>
  );
}
