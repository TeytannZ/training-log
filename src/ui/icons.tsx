const PATHS = {
  account: <><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" /></>,
  back: <path d="M9 5l7 7-7 7" />,
  next: <path d="M15 5l-7 7 7 7" />,
  check: <path d="M5 13l5 5L19 7" strokeWidth="3" />,
  warning: <path d="M12 3L2 20h20zM12 10v4M12 17h.01" />,
  question: <path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01" strokeWidth="2.4" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="4" />,
  fire: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3 0-6 2-10z" />,
  today: <path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10" />,
  plan: <path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" />,
  learn: <path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14" />,
  progress: <path d="M4 19h16M7 15v-4M12 15V6M17 15V9" />,
} as const
export type IconName = keyof typeof PATHS
export const Icon = ({ name }: { name: IconName }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{PATHS[name]}</svg>
