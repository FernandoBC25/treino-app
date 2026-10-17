import type { CSSProperties, ReactNode } from 'react';

export type IconName = 'dumbbell' | 'bell' | 'user' | 'check' | 'lock' | 'play' | 'partial' | 'missed' | 'rest' | 'back' | 'calendar' | 'cardio' | 'info' | 'next' | 'clock' | 'speed' | 'incline' | 'edit' | 'settings' | 'comment';

export function Icon({ name, className, style }: { name: IconName; className?: string; style?: CSSProperties }) {
  const paths: Record<IconName, ReactNode> = {
    comment: <path d="M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2Z" />,
    edit: <><path d="m4 16-1 5 5-1L20 8l-4-4ZM14 6l4 4" /></>,
    settings: <><path d="m9 3-1 3-3 1v4l2 1v2l-2 1v4l3 1 1 2h6l1-2 3-1v-4l-2-1v-2l2-1V7l-3-1-1-3Z" /><circle cx="12" cy="12" r="3" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 6v6l5 3" /></>,
    speed: <><path d="M5 20a9 9 0 1 1 14 0M12 3v3M4 7l2 2M20 7l-2 2M3 14h3M18 14h3M12 14l5-6" /><circle cx="12" cy="14" r="1" /></>,
    incline: <><path d="M3 21h18V3ZM17 13v4" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></>,
    next: <path d="m9 5 7 7-7 7" />,
    back: <path d="m14 5-7 7 7 7M7 12h14" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M7 14h1M12 14h1M17 14h1M7 18h1M12 18h1" /></>,
    cardio: <><path d="M3 20h18M5 17h13l-3-9h4M14 8l-2-4h6M9 17l3-9" /><circle cx="6" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
    dumbbell: <><path d="M7 5v14M17 5v14M4 8v8M20 8v8M7 12h10M2 11v2M22 11v2" strokeWidth="3.2" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /><path d="M12 2V1" /></>,
    user: <><circle cx="12" cy="8" r="4" fill="currentColor" stroke="none" /><path d="M4 21v-2a8 8 0 0 1 16 0v2Z" fill="currentColor" stroke="none" /></>,
    check: <path d="m5 12 4 4L19 6" strokeWidth="3" />,
    lock: <><rect x="6" y="10" width="12" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" /></>,
    play: <path d="M7 4v16l13-8Z" fill="currentColor" stroke="none" />,
    partial: <><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></>,
    missed: <path d="m8 8 8 8M16 8l-8 8" />,
    rest: <path d="M20 15a8 8 0 0 1-11-11 8 8 0 1 0 11 11Z" />,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true">{paths[name]}</svg>;
}
