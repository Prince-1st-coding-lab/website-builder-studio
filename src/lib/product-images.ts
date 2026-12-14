export const imageKeys = [
  "laptop-probook", "laptop-thinkpad", "laptop-latitude", "laptop-student",
  "desktop-sff", "desktop-tower", "desktop-aio",
  "monitor-24", "monitor-22", "monitor-27",
  "keyboard-mouse", "hdd", "backpack", "usb",
  "security-home", "security-business", "software-office", "software-os",
  "service-setup", "service-network", "service-repair", "service-maintenance",
] as const;
export type ImageKey = (typeof imageKeys)[number];

// Photos are plain files in public/images/products so they load on any host (Vercel, custom domains, Lovable).
export const productImage = (key: ImageKey | "hero"): string => `/images/products/${key}.webp`;
