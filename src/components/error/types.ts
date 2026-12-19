export type ErrorScreenProps = {
  title?: string;
  text?: string;
  error: unknown;
  retry: () => void;
};

export type PanelBoundaryProps = {
  text: string;
};

export type PanelNoticeProps = PanelBoundaryProps & {
  retry: () => void;
};
