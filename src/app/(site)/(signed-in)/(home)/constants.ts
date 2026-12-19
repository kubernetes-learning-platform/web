import type { HomeNotice } from "./types";

export const sessionEndedNotice: HomeNotice = {
  severity: "success",
  text: "Session ended. The cluster was deleted.",
};
