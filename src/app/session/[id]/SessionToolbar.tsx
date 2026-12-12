import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { TopBar } from "@/components/header/TopBar";
import { Icon } from "@/components/icon/Icon";
import { ElapsedTime } from "@/components/status/ElapsedTime";
import { SessionStatus } from "@/components/status/SessionStatus";
import { activePhases } from "@/lib/session/constants";
import type { SessionToolbarProps } from "./types";

export function SessionToolbar({ view }: SessionToolbarProps) {
  return (
    <TopBar
      start={
        <>
          <Button href="/" sx={{ flex: "none", height: 32, pl: 0.5, pr: 1, gap: 0.5 }}>
            <Icon name="chevronLeft" />
            Home
          </Button>
          {view && (
            <>
              <Typography component="h1" noWrap sx={{ fontWeight: 600 }}>
                {view.title}
              </Typography>
              <SessionStatus phase={view.phase} />
              {view.detail ? (
                <Typography component="span" variant="body2" sx={{ color: "text.hint" }}>
                  {view.detail}
                </Typography>
              ) : (
                view.startedAt &&
                activePhases.has(view.phase) && (
                  <Typography component="span" variant="body2" sx={{ color: "text.hint" }}>
                    <ElapsedTime since={view.startedAt} />
                  </Typography>
                )
              )}
            </>
          )}
        </>
      }
    />
  );
}
