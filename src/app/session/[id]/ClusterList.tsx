import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Fragment } from "react";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { entitiesOfKind } from "@/state/topology/selectors";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { staleOpacity } from "./constants";
import type { ClusterListProps } from "./types";
import { entityText, healthStatus, kindsIn } from "./utils";

export function ClusterList({ stale }: ClusterListProps) {
  const topology = useTopologyStore((store) => store.topology);

  return (
    <Stack
      spacing={3}
      aria-busy={stale}
      sx={{
        width: "100%",
        maxWidth: 720,
        mx: "auto",
        px: 3,
        pt: 8,
        pb: 4,
        opacity: stale ? staleOpacity : 1,
      }}
    >
      {kindsIn(topology.entities).map((kind) => {
        const entities = entitiesOfKind(topology, kind);
        return (
          <Stack component="section" key={kind} spacing={1} aria-label={kind}>
            <Typography variant="body2" color="textSecondary">
              {kind} · {entities.length}
            </Typography>
            <Box sx={{ bgcolor: "surface.raised", borderRadius: 1 }}>
              {entities.map((entity, index) => {
                const { shape, color } = healthStatus(entity);
                return (
                  <Fragment key={entity.id}>
                    {index > 0 && <Divider />}
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ alignItems: "center", px: 2, py: 1.25 }}
                    >
                      <Box component="span" sx={{ display: "inline-flex", color }}>
                        <StatusGlyph shape={shape} />
                      </Box>
                      <Typography variant="code" noWrap sx={{ flex: "1 1 auto", minWidth: 0 }}>
                        {entity.name}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" noWrap>
                        {entityText(entity)}
                      </Typography>
                    </Stack>
                  </Fragment>
                );
              })}
            </Box>
          </Stack>
        );
      })}
    </Stack>
  );
}
