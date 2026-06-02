import type { Locale } from './locale/types.ts';

export type OpenResumeBuildConfig = {
  showResumeBrowser?: boolean;
  showResumeUi?: boolean;
};

export type OpenResumeConfig = {
  resumesDir?: string;
  themesDir?: string;
  assetsDir?: string;
  port?: number;
  locale?: Locale;
  build?: OpenResumeBuildConfig;
};
