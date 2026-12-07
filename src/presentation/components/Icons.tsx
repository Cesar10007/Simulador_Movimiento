import type { SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> & { size?: number };

function Svg({ size = 18, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconPlay({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M7.5 5.2v13.6L19 12z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconPause({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconRestart({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
      <path d="M3.2 4.4v5h5" />
    </Svg>
  );
}

export function IconInfo({ size = 16, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.2" />
      <circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconDownload({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 3.5v11.5" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M4.5 20.5h15" />
    </Svg>
  );
}

export function IconPlus({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function IconTrash({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M4 7h16" />
      <path d="M9.5 7V4.8h5V7" />
      <path d="M6.5 7l.8 12.2a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />
      <path d="M10.3 11v6M13.7 11v6" />
    </Svg>
  );
}

export function IconChevronDown({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="m6 9.5 6 6 6-6" />
    </Svg>
  );
}

export function IconActivity({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M3 13.5h4l2.6-6.5 4 11 2.4-7 1.5 2.5H21" />
    </Svg>
  );
}

export function IconTable({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.4" />
      <path d="M3.5 9.5h17M9.5 9.5v10" />
    </Svg>
  );
}

export function IconCompare({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M7 4.5v15M17 4.5v15" />
      <path d="m4 8 3-3.5L10 8M14 16l3 3.5 3-3.5" />
    </Svg>
  );
}

export function IconBook({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" />
      <path d="M8 7.5h7" />
    </Svg>
  );
}

export function IconSparkles({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 3.5c.7 4 2.3 5.6 6.3 6.3-4 .7-5.6 2.3-6.3 6.3-.7-4-2.3-5.6-6.3-6.3 4-.7 5.6-2.3 6.3-6.3z" />
      <path d="M18.5 15.5c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8z" />
    </Svg>
  );
}

export function IconSliders({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M5 4v5M5 14v6M12 4v9M12 18v2M19 4v2M19 11v9" />
      <circle cx="5" cy="11.5" r="2.2" />
      <circle cx="12" cy="15.5" r="2.2" />
      <circle cx="19" cy="8.5" r="2.2" />
    </Svg>
  );
}

export function IconCheck({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="m4.5 12.5 5 5 10-11" />
    </Svg>
  );
}

export function IconClose({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Svg>
  );
}

export function IconLoop({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M17 3.5 20.5 7 17 10.5" />
      <path d="M3.5 12V9.8A2.8 2.8 0 0 1 6.3 7h14.2" />
      <path d="M7 20.5 3.5 17 7 13.5" />
      <path d="M20.5 12v2.2a2.8 2.8 0 0 1-2.8 2.8H3.5" />
    </Svg>
  );
}

export function IconArrowUpRight({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M7 17 17 7M9 7h8v8" />
    </Svg>
  );
}

export function IconArrowUp({ size = 16, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" />
    </Svg>
  );
}

export function IconArrowDown({ size = 16, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 5v14M6.5 13.5 12 19l5.5-5.5" />
    </Svg>
  );
}

export function IconTarget({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconRocket({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12.5 4.2c3-2.1 6-1.8 7.3-1.4.4 1.3.7 4.3-1.4 7.3l-5 6.7-5.9-5.9z" />
      <circle cx="14.7" cy="7.6" r="1.8" />
      <path d="m7.5 10.9-3.1 1.4-1.6 4 3.6-.6M12.8 17.1l-1.4 3.1-4 1.6.6-3.6" />
    </Svg>
  );
}
