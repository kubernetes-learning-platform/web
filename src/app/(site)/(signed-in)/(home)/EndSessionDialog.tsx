import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { WaitingButton } from "@/components/button/WaitingButton";
import type { EndSessionDialogProps } from "./types";

export function EndSessionDialog({ open, ending, onCancel, onEnd }: EndSessionDialogProps) {
  return (
    <Dialog open={open} onClose={ending ? undefined : onCancel}>
      <DialogTitle>End your session?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          The cluster and everything on it will be deleted. This can’t be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={ending}>
          Cancel
        </Button>
        <WaitingButton color="error" waiting={ending} onClick={onEnd}>
          End session
        </WaitingButton>
      </DialogActions>
    </Dialog>
  );
}
