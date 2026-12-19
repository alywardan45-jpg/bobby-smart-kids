export const CHILD_AVATARS = ['owl', 'fox', 'bear', 'rabbit', 'cat', 'panda'] as const;
export type ChildAvatarId = (typeof CHILD_AVATARS)[number];

interface ChildAvatarProps {
  avatar: string;
  size?: number;
  className?: string;
}

const EYES = (
  <>
    <circle cx="25" cy="36" r="3.2" fill="var(--ink)" />
    <circle cx="39" cy="36" r="3.2" fill="var(--ink)" />
    <circle cx="26" cy="35" r="1" fill="var(--white)" />
    <circle cx="40" cy="35" r="1" fill="var(--white)" />
  </>
);

/** Six lightweight inline-SVG kid avatars. Unknown values fall back to the owl. */
export function ChildAvatar({ avatar, size = 40, className = '' }: ChildAvatarProps) {
  const id = (CHILD_AVATARS as readonly string[]).includes(avatar) ? avatar : 'owl';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={id}
      focusable="false"
    >
      {id === 'owl' && (
        <>
          <circle cx="32" cy="34" r="24" fill="var(--owl)" />
          <circle cx="32" cy="38" r="16" fill="var(--surface-2)" />
          <path d="M14 16l8 8-12 2z M50 16l-8 8 12 2z" fill="var(--owl-dark)" />
          <circle cx="25" cy="33" r="6" fill="var(--sun)" />
          <circle cx="39" cy="33" r="6" fill="var(--sun)" />
          {EYES}
          <path d="M32 40l-4 5h8z" fill="var(--peach-500)" />
        </>
      )}
      {id === 'fox' && (
        <>
          <path d="M10 12l14 10-10 8z M54 12L40 22l10 8z" fill="var(--peach-500)" />
          <circle cx="32" cy="34" r="22" fill="var(--peach-300)" />
          <path d="M32 50c-8 0-13-6-13-12h26c0 6-5 12-13 12z" fill="var(--surface)" />
          {EYES}
          <circle cx="32" cy="44" r="2.6" fill="var(--ink)" />
        </>
      )}
      {id === 'bear' && (
        <>
          <circle cx="15" cy="15" r="9" fill="var(--owl)" />
          <circle cx="49" cy="15" r="9" fill="var(--owl)" />
          <circle cx="32" cy="34" r="22" fill="var(--owl)" />
          <circle cx="32" cy="42" r="11" fill="var(--surface-2)" />
          {EYES}
          <ellipse cx="32" cy="41" rx="4" ry="3" fill="var(--ink)" />
        </>
      )}
      {id === 'rabbit' && (
        <>
          <ellipse cx="23" cy="12" rx="6" ry="12" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
          <ellipse cx="41" cy="12" rx="6" ry="12" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
          <circle cx="32" cy="36" r="21" fill="var(--surface)" />
          {EYES}
          <path d="M32 43l-3 3h6z" fill="var(--heart)" />
        </>
      )}
      {id === 'cat' && (
        <>
          <path d="M12 16l12 8-12 6z M52 16l-12 8 12 6z" fill="var(--lav-500)" />
          <circle cx="32" cy="35" r="22" fill="var(--lav-300)" />
          {EYES}
          <path d="M28 43h8l-4 4z" fill="var(--ink)" />
          <path d="M16 34h10 M38 34h10" stroke="var(--ink)" strokeWidth="1.5" />
        </>
      )}
      {id === 'panda' && (
        <>
          <circle cx="14" cy="14" r="9" fill="var(--ink)" />
          <circle cx="50" cy="14" r="9" fill="var(--ink)" />
          <circle cx="32" cy="35" r="22" fill="var(--surface)" />
          <ellipse cx="24" cy="32" rx="6" ry="7" fill="var(--ink)" />
          <ellipse cx="40" cy="32" rx="6" ry="7" fill="var(--ink)" />
          <circle cx="24" cy="32" r="2.4" fill="var(--white)" />
          <circle cx="40" cy="32" r="2.4" fill="var(--white)" />
          <ellipse cx="32" cy="42" rx="3.5" ry="2.5" fill="var(--ink)" />
        </>
      )}
    </svg>
  );
}
