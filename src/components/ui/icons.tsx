import type { SVGProps } from 'react';

/**
 * Ikon digambar sendiri untuk Bilik Kucing: garis 1.7, ujung membulat,
 * bentuk sederhana seperti ilustrasi di feed kafe. Bukan set ikon umum,
 * supaya tidak terlihat seperti templat.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = ({ size = 20, ...props }: IconProps) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
});

export const PawIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <ellipse cx="12" cy="15.5" rx="4.6" ry="4" />
    <ellipse cx="6.2" cy="9.4" rx="2" ry="2.6" />
    <ellipse cx="10.4" cy="6.6" rx="2" ry="2.7" />
    <ellipse cx="15.2" cy="6.9" rx="2" ry="2.7" />
    <ellipse cx="18.4" cy="10.2" rx="1.9" ry="2.4" />
  </svg>
);

export const BowlIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 11h16l-1.6 5.2A3 3 0 0 1 15.5 18h-7a3 3 0 0 1-2.9-1.8L4 11Z" />
    <path d="M8.5 8c0-1.4 1.6-1.7 1.6-3.2M13 8c0-1.4 1.6-1.7 1.6-3.2" />
  </svg>
);

export const ClockIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.2" />
    <path d="M12 7.6V12l3 1.8" />
  </svg>
);

export const PinIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 21s6.2-5.4 6.2-10A6.2 6.2 0 0 0 5.8 11c0 4.6 6.2 10 6.2 10Z" />
    <circle cx="12" cy="10.6" r="2.3" />
  </svg>
);

export const ChatIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.4 6.6A2.6 2.6 0 0 1 7 4h10a2.6 2.6 0 0 1 2.6 2.6v6.2A2.6 2.6 0 0 1 17 15.4h-5.8L7 19v-3.6h-.4A2.2 2.2 0 0 1 4.4 13V6.6Z" />
    <path d="M9 9.4h6M9 12h3.6" />
  </svg>
);

export const CalendarIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="5.6" width="16" height="14.4" rx="2.4" />
    <path d="M4 10h16M8.4 3.8v3.4M15.6 3.8v3.4" />
  </svg>
);

export const StarIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 4.4l2.3 4.9 5.3.7-3.9 3.7 1 5.3L12 16.5 7.3 19l1-5.3L4.4 10l5.3-.7L12 4.4Z" />
  </svg>
);

export const SearchIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="6.4" />
    <path d="M15.8 15.8 20 20" />
  </svg>
);

export const SlidersIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 8h10M18 8h2M4 16h4M12 16h8" />
    <circle cx="16" cy="8" r="2" />
    <circle cx="10" cy="16" r="2" />
  </svg>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M19 12H5M10.5 6.5 5 12l5.5 5.5" />
  </svg>
);

export const ArrowRightIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5" />
  </svg>
);

export const CloseIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const MenuIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);

export const CheckIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 12.6 9.6 17 19 7.4" />
  </svg>
);

export const AlertIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 8.5v5" />
    <path d="M12 17h.01" />
    <path d="M10.3 4.2 2.8 17.4A2 2 0 0 0 4.5 20.4h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />
  </svg>
);

export const PlusIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const EditIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.8 19.2h3.4L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2v3Z" />
    <path d="M14.6 6.8l2.6 2.6" />
  </svg>
);

export const TrashIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5.6 7.4h12.8M9.4 7.4V5.6h5.2v1.8M7 7.4l.8 11a1.8 1.8 0 0 0 1.8 1.6h4.8a1.8 1.8 0 0 0 1.8-1.6l.8-11" />
  </svg>
);

export const BellIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6.8 10.4a5.2 5.2 0 0 1 10.4 0c0 4 1.6 5.2 1.6 5.2H5.2s1.6-1.2 1.6-5.2Z" />
    <path d="M10.4 18.4a1.8 1.8 0 0 0 3.2 0" />
  </svg>
);

export const ChartIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.6 19.4V4.6M4.6 19.4h14.8" />
    <path d="M8.6 16V12M12.4 16V8.4M16.2 16v-5.4" />
  </svg>
);

export const CatIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6.2 6 5 3.4l3.4 1.4a8.4 8.4 0 0 1 7.2 0L19 3.4 17.8 6a7.4 7.4 0 0 1 .2 8.4c-1.2 2-3.4 3.2-6 3.2s-4.8-1.2-6-3.2A7.4 7.4 0 0 1 6.2 6Z" />
    <path d="M9.4 11.6h.02M14.6 11.6h.02M10.6 15.4c.9.6 1.9.6 2.8 0" />
  </svg>
);

export const WhatsAppIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" />
    <path d="M9.2 9.2c.5 2 2 3.5 4 4l.9-1.1 1.9.8c-.2 1.2-1.2 1.9-2.4 1.8-2.8-.3-5-2.5-5.3-5.3-.1-1.2.6-2.2 1.8-2.4l.8 1.9-1.7.9" />
  </svg>
);

export const InstagramIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4.4" y="4.4" width="15.2" height="15.2" rx="4.4" />
    <circle cx="12" cy="12" r="3.6" />
    <path d="M16.9 7.2h.02" />
  </svg>
);

export const UserIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8.6" r="3.6" />
    <path d="M5.2 20c.8-3.2 3.6-5 6.8-5s6 1.8 6.8 5" />
  </svg>
);

export const LogoutIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M14.4 5.6H18a1.8 1.8 0 0 1 1.8 1.8v9.2A1.8 1.8 0 0 1 18 18.4h-3.6" />
    <path d="M10.6 8.6 7 12l3.6 3.4M7 12h8.4" />
  </svg>
);

export const DocumentIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6.4 3.8h7L18 8.4v11a1.8 1.8 0 0 1-1.8 1.8H6.4a1.8 1.8 0 0 1-1.8-1.8V5.6a1.8 1.8 0 0 1 1.8-1.8Z" />
    <path d="M13 3.8V9h4.6M8.6 13h6.8M8.6 16.4h4.6" />
  </svg>
);

export const TicketIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 8.4V6.8A1.8 1.8 0 0 1 5.8 5h12.4A1.8 1.8 0 0 1 20 6.8v1.6a3.6 3.6 0 0 0 0 7.2v1.6A1.8 1.8 0 0 1 18.2 19H5.8A1.8 1.8 0 0 1 4 17.2v-1.6a3.6 3.6 0 0 0 0-7.2Z" />
    <path d="M9.6 9v6" />
  </svg>
);
