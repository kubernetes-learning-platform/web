"use client";

import { catchError } from "next/error";
import { PanelNotice } from "./PanelNotice";
import type { PanelBoundaryProps } from "./types";

export const PanelBoundary = catchError(({ text }: PanelBoundaryProps, { retry }) => (
  <PanelNotice text={text} retry={retry} />
));
