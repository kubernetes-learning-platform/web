"use client";

import AppBar from "@mui/material/AppBar";
import Link from "@mui/material/Link";
import Toolbar from "@mui/material/Toolbar";
import NextLink from "next/link";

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
