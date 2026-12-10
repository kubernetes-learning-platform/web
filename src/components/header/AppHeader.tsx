import Link from "@mui/material/Link";
import { AccountMenu } from "@/components/account/AccountMenu";
import { appName } from "@/lib/constants";
import { TopBar } from "./TopBar";

export function AppHeader() {
  return (
    <TopBar
      start={
        <Link
          href="/"
          color="textPrimary"
          variant="body1"
          sx={{ fontWeight: 600, whiteSpace: "nowrap" }}
        >
          {appName}
        </Link>
      }
      end={<AccountMenu />}
    />
  );
}
