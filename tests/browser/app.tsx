import { create, type DescMessage, type MessageInitShape, toJson } from "@bufbuild/protobuf";
import { ErrorCode, ErrorSchema } from "@kubernetes-learning-platform/contracts";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { makeQueryClient } from "@/state/query/queryClient";
import { theme } from "@/theme/theme";

export const router = { push: vi.fn(), replace: vi.fn(), refresh: vi.fn() };

export function reply<Desc extends DescMessage>(
  schema: Desc,
  value: MessageInitShape<Desc>,
  status = 200,
): Response {
  return Response.json(toJson(schema, create(schema, value)), { status });
}

export function refusal(status: number, message: string, code = ErrorCode.INTERNAL): Response {
  return reply(ErrorSchema, { code, message }, status);
}

export function answerApi(answers: Record<string, () => Response | Promise<Response>>) {
  const fetch = vi.fn(async (url: string, init: RequestInit) => {
    const call = `${init.method} ${url}`;
    const answer = answers[call];
    if (!answer) {
      throw new Error(`No answer for ${call}`);
    }
    return answer();
  });
  vi.stubGlobal("fetch", fetch);
  return (call: string) =>
    fetch.mock.calls.filter(([url, init]) => `${init.method} ${url}` === call);
}

export function renderApp(children: ReactNode) {
  return render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={makeQueryClient()}>{children}</QueryClientProvider>
    </ThemeProvider>,
  );
}
