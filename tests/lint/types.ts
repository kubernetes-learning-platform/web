export type LintCase = {
  rule: string;
  file: string;
  message: string;
  bad: string;
  good: string;
};

export type LintReport = {
  diagnostics: {
    category: string;
    message: string;
    location?: { path?: string };
  }[];
};
