export const imageKeys = [
  "laptop-probook", "laptop-thinkpad", "laptop-latitude", "laptop-student",
  "desktop-sff", "desktop-tower", "desktop-aio",
  "monitor-24", "monitor-22", "monitor-27",
  "keyboard-mouse", "hdd", "backpack", "usb",
  "security-home", "security-business", "software-office", "software-os",
  "service-setup", "service-network", "service-repair", "service-maintenance",
] as const;
export type ImageKey = (typeof imageKeys)[number];

const pointers = import.meta.glob<{ url: string }>("../assets/products/*.asset.json", { eager: true, import: "default" });

const urls: Partial<Record<string, string>> = {};
for (const [path, ptr] of Object.entries(pointers)) {
  const key = path.split("/").pop()?.replace(".jpg.asset.json", "");
  if (key) urls[key] = ptr.url;
}

export const productImage = (key: ImageKey | "hero"): string | undefined => urls[key];
