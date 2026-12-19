import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import OutlinedInput from "@mui/material/OutlinedInput";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useActionState } from "react";
import { SubmitButton } from "@/components/button/SubmitButton";
import { useSignIn } from "@/state/account/hooks/useSignIn";
import { emptyNameForm, maxNameLength, nameHint, nameHintId, nameInputId } from "./constants";
import type { NameFormProps, NameFormState } from "./types";
import { refusalText } from "./utils";

export function NameForm({ primary, signedIn }: NameFormProps) {
  const signIn = useSignIn();
  const [{ name, error }, submit] = useActionState(
    async (_previous: NameFormState, form: FormData): Promise<NameFormState> => {
      const name = String(form.get("name") ?? "");
      return signIn.mutateAsync(name).then(
        () => ({ name, error: null }),
        (refusal: unknown) => ({ name, error: refusalText(refusal) }),
      );
    },
    emptyNameForm,
  );

  return (
    <Stack component="form" action={submit} noValidate spacing={2}>
      <FormControl fullWidth error={error !== null} sx={{ gap: 1.25 }}>
        <Typography
          component="label"
          htmlFor={nameInputId}
          variant="body2"
          color="textSecondary"
          sx={{ fontWeight: 500 }}
        >
          Your name
        </Typography>
        <OutlinedInput
          id={nameInputId}
          name="name"
          autoComplete="name"
          defaultValue={name}
          aria-describedby={nameHintId}
          slotProps={{ input: { maxLength: maxNameLength } }}
        />
        <FormHelperText id={nameHintId}>{error ?? nameHint}</FormHelperText>
      </FormControl>
      <SubmitButton
        variant="contained"
        color={primary ? "primary" : "secondary"}
        size="large"
        waiting={signedIn}
      >
        Sign in
      </SubmitButton>
    </Stack>
  );
}
