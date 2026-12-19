import { useFormStatus } from "react-dom";
import type { WaitingButtonProps } from "./types";
import { WaitingButton } from "./WaitingButton";

export function SubmitButton({ waiting, ...props }: WaitingButtonProps) {
  const { pending } = useFormStatus();
  return <WaitingButton {...props} type="submit" waiting={pending || waiting} />;
}
