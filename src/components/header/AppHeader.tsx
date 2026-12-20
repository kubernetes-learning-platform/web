import Link from "@mui/material/Link";
import Image from "next/image";
import { AccountMenu } from "@/components/account/AccountMenu";
import { wordmark } from "./constants";
import { TopBar } from "./TopBar";

export function AppHeader() {
  return (
    <TopBar
      start={
        <Link href="/" sx={{ display: "inline-flex", alignItems: "center", flex: "none" }}>
          <Image
            src={wordmark.src}
            alt={wordmark.alt}
            width={wordmark.width}
            height={wordmark.height}
            loading="eager"
          />
        </Link>
      }
      end={<AccountMenu />}
    />
  );
}
