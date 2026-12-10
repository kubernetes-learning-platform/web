"use client";

import AppBar from "@mui/material/AppBar";
import Link from "@mui/material/Link";
import Toolbar from "@mui/material/Toolbar";
import NextLink from "next/link";

// The header on every page. It's a client component, so it can show who is signed in.
export function AppHeader() {
  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        <Link component={NextLink} href="/" color="inherit" underline="none" variant="h6">
          kubernetes-learning
        </Link>
      </Toolbar>
    </AppBar>
  );
}
