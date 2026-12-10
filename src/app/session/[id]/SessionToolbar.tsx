import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { TopBar } from "@/components/header/TopBar";
import { Icon } from "@/components/icon/Icon";
import { ElapsedTime } from "@/components/status/ElapsedTime";
import { SessionStatus } from "@/components/status/SessionStatus";
import { isActive, sessionTitle } from "@/lib/session/utils";
import type { SessionToolbarProps } from "./types";

export function SessionToolbar({ session }: SessionToolbarProps) {
  return (
    <TopBar
      start={
        <>
          <Button href="/" sx={{ flex: "none", height: 32, pl: 0.5, pr: 1, gap: 0.5 }}>
            <Icon name="chevronLeft" />
            Home
          </Button>
          {session && (
            <>
              <Typography component="h1" noWrap sx={{ fontWeight: 600 }}>
                {sessionTitle(session)}
              </Typography>
              <SessionStatus phase={session.phase} />
              {session.startedAt && isActive(session) && (
                <Typography component="span" variant="body2" sx={{ color: "text.hint" }}>
                  <ElapsedTime since={session.startedAt} />
                </Typography>
              )}
            </>
          )}
        </>
      }
    />
  );
}
