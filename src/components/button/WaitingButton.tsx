import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { labelAway, labelStyle, spinnerStyle } from "./constants";
import type { WaitingButtonProps } from "./types";
import { waitingColors } from "./utils";

export function WaitingButton({
  waiting,
  disabled,
  startIcon,
  children,
  ...props
}: WaitingButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled || waiting}
      aria-busy={waiting}
      sx={waiting ? { "&.Mui-disabled": waitingColors(props.variant, props.color) } : undefined}
    >
      <Box component="span" sx={[labelStyle, waiting && labelAway]}>
        {startIcon}
        {children}
      </Box>
      {waiting && (
        <Box component="span" sx={spinnerStyle}>
          <CircularProgress aria-label="Loading" color="inherit" size={18} />
        </Box>
      )}
    </Button>
  );
}
