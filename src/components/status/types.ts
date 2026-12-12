import type { Timestamp } from "@bufbuild/protobuf/wkt";
import type { SessionPhase } from "@kubernetes-learning-platform/contracts";
import type { glyphStyles } from "./constants";

export type GlyphShape = keyof typeof glyphStyles;

export type PhaseStatus = {
  label: string;
  shape: GlyphShape;
  color: string;
};

export type HealthStatus = {
  shape: GlyphShape;
  color: string;
};

export type StatusGlyphProps = {
  shape: GlyphShape;
};

export type SessionStatusProps = {
  phase: SessionPhase;
};

export type ElapsedTimeProps = {
  since: Timestamp;
};
