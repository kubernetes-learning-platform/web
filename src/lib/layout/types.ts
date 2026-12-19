import type { ELK } from "elkjs/lib/elk-api";

export type ElkWorker = {
  elk: ELK;
  failure: Promise<never>;
};
