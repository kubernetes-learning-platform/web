import Elk, { type ELK, type ElkNode } from "elkjs/lib/elk-api";
import { workerFailed } from "./constants";
import type { ElkWorker } from "./types";

let running: ElkWorker | null = null;

export async function elkLayout(graph: ElkNode): Promise<ElkNode> {
  running ??= startWorker();
  const { elk, failure } = running;
  return Promise.race([elk.layout(graph), failure]);
}

function startWorker(): ElkWorker {
  const worker = new Worker(new URL("elkjs/lib/elk-worker.min.js", import.meta.url));
  const failure = new Promise<never>((_resolve, reject) => {
    worker.onerror = (event) => {
      running = null;
      worker.terminate();
      reject(new Error(event.message || workerFailed));
    };
  });
  failure.catch(() => {});
  const elk: ELK = new Elk({ workerFactory: () => worker });
  return { elk, failure };
}
