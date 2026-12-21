import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { startingLineStyles, startingTitle } from "./constants";
import type { StartingStageProps } from "./types";

export function StartingStage({ lines }: StartingStageProps) {
  return (
    <Stack spacing={1.5} sx={{ alignItems: "flex-start", width: "100%", maxWidth: 440 }}>
      <Typography variant="h2">{startingTitle}</Typography>
      <Stack
        component="ol"
        spacing={1.25}
        sx={{ width: "100%", m: 0, mt: 0.5, p: 0, listStyle: "none" }}
      >
        {lines.map((line) => {
          const style = startingLineStyles[line.state];
          return (
            <Stack
              key={line.id}
              component="li"
              direction="row"
              aria-current={line.state === "now" ? "step" : undefined}
              sx={{ alignItems: "center", gap: 1.5 }}
            >
              <Stack component="span" sx={{ color: style.glyph }}>
                <StatusGlyph shape={style.shape} />
              </Stack>
              <Typography
                component="span"
                sx={{ flex: 1, color: style.label, fontWeight: style.weight }}
              >
                {line.label}
              </Typography>
              <Typography component="span" variant="body2" sx={{ color: style.wordColor }}>
                {style.word}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
}
