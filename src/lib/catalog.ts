import { productImage, type ImageKey } from "./product-images";

export type Availability = "In stock" | "Limited stock" | "Available on order";
export type Product = {
  slug: string;
  name: string;
  desc: string;
  details: string;
  /** Indicative price in RWF; null means price on request (services, business licences). */
  price: number | null;
  availability: Availability;
  images: ImageKey[];
  specs: [string, string][];
  /** Services are quoted, not bought online. */
  kind: "product" | "service";
};
export type Sub = { slug: string; name: string; desc: string; image: ImageKey; products: Product[] };
export type Category = { slug: string; name: string; short: string; desc: string; image: ImageKey; subs: Sub[] };

type P = Omit<Product, "kind" | "details"> & { details?: string };
const item = (p: P): Product => ({ kind: "product", details: p.desc, ...p });
const service = (p: Omit<P, "price" | "availability">): Product => ({ kind: "service", details: p.desc, price: null, availability: "Available on order", ...p });

export const catalog: Category[] = [
  { slug: "computers", name: "Computers & IT Equipment", short: "Computers", image: "laptop-probook", desc: "Laptops, desktops, monitors, accessories and business hardware.", subs: [
    { slug: "laptops", name: "Laptops", image: "laptop-probook", desc: "Business, education and professional laptops.", products: [
      item({ slug: "hp-probook-450", name: "HP ProBook 450", desc: "15.6\" business laptop, Intel Core i5, 8GB RAM, 512GB SSD.", details: "A dependable 15.6-inch business laptop with a comfortable full-size keyboard, fast SSD storage and the connectivity an office needs. A good fit for everyday office work, accounting and administration.", price: 780000, availability: "In stock", images: ["laptop-probook", "laptop-latitude", "laptop-student"], specs: [["Processor", "Intel Core i5 (13th gen)"], ["Memory", "8GB DDR4"], ["Storage", "512GB SSD"], ["Display", "15.6\" Full HD"], ["Operating system", "Windows 11 Pro"], ["Warranty", "1 year"]] }),
      item({ slug: "lenovo-thinkpad-e14", name: "Lenovo ThinkPad E14", desc: "14\" durable laptop for professionals, Core i7, 16GB RAM.", details: "A compact, durable 14-inch laptop built for professionals who travel between offices. Strong performance for multitasking, spreadsheets and video calls.", price: 1150000, availability: "Limited stock", images: ["laptop-thinkpad", "laptop-latitude"], specs: [["Processor", "Intel Core i7"], ["Memory", "16GB"], ["Storage", "512GB SSD"], ["Display", "14\" Full HD IPS"], ["Operating system", "Windows 11 Pro"], ["Warranty", "1 year"]] }),
      item({ slug: "dell-latitude-3440", name: "Dell Latitude 3440", desc: "Reliable everyday business laptop with long battery life.", details: "An everyday business laptop with long battery life and a slim design, suited to staff who work on the move.", price: 890000, availability: "In stock", images: ["laptop-latitude", "laptop-probook"], specs: [["Processor", "Intel Core i5"], ["Memory", "8GB"], ["Storage", "256GB SSD"], ["Display", "14\" Full HD"], ["Battery", "Up to 10 hours"], ["Warranty", "1 year"]] }),
      item({ slug: "hp-250-g9", name: "HP 250 G9", desc: "Affordable laptop for students and everyday tasks.", details: "An affordable laptop for students, home use and light office tasks such as documents, browsing and online classes.", price: 520000, availability: "In stock", images: ["laptop-student", "laptop-probook"], specs: [["Processor", "Intel Core i3"], ["Memory", "8GB"], ["Storage", "256GB SSD"], ["Display", "15.6\" HD"], ["Operating system", "Windows 11 Home"], ["Warranty", "1 year"]] }),
    ] },
    { slug: "desktops", name: "Desktop Computers", image: "desktop-tower", desc: "Reliable desktops and all-in-one computers.", products: [
      item({ slug: "hp-prodesk-400", name: "HP ProDesk 400", desc: "Compact office desktop, Core i5, 8GB RAM.", price: 690000, availability: "In stock", images: ["desktop-sff", "desktop-tower"], specs: [["Processor", "Intel Core i5"], ["Memory", "8GB"], ["Storage", "512GB SSD"], ["Form factor", "Small form factor"], ["Included", "Keyboard and mouse"], ["Warranty", "1 year"]] }),
      item({ slug: "dell-optiplex-7010", name: "Dell OptiPlex 7010", desc: "Business tower for demanding office work.", price: 850000, availability: "Available on order", images: ["desktop-tower", "desktop-sff"], specs: [["Processor", "Intel Core i7"], ["Memory", "16GB"], ["Storage", "512GB SSD"], ["Form factor", "Tower"], ["Included", "Keyboard and mouse"], ["Warranty", "1 year"]] }),
      item({ slug: "lenovo-ideacentre-aio-3", name: "Lenovo IdeaCentre AIO 3", desc: "24\" all-in-one computer for home and office.", price: 980000, availability: "Limited stock", images: ["desktop-aio"], specs: [["Processor", "AMD Ryzen 5"], ["Memory", "8GB"], ["Storage", "512GB SSD"], ["Display", "23.8\" Full HD"], ["Included", "Keyboard and mouse"], ["Warranty", "1 year"]] }),
    ] },
    { slug: "monitors", name: "Monitors", image: "monitor-24", desc: "Office, design and dual-screen monitors.", products: [
      item({ slug: "dell-p2422h", name: "Dell 24\" P2422H", desc: "Full HD IPS monitor with adjustable stand.", price: 245000, availability: "In stock", images: ["monitor-24", "monitor-27"], specs: [["Screen size", "23.8\""], ["Resolution", "1920 × 1080"], ["Panel", "IPS"], ["Ports", "HDMI, DisplayPort, USB"], ["Stand", "Height adjustable"]] }),
      item({ slug: "hp-v22", name: "HP V22 21.5\"", desc: "Everyday Full HD monitor.", price: 135000, availability: "In stock", images: ["monitor-22"], specs: [["Screen size", "21.5\""], ["Resolution", "1920 × 1080"], ["Ports", "HDMI, VGA"], ["Stand", "Tilt"]] }),
      item({ slug: "lenovo-thinkvision-27", name: "Lenovo ThinkVision 27\"", desc: "Large screen for productivity and design.", price: 340000, availability: "Available on order", images: ["monitor-27", "monitor-24"], specs: [["Screen size", "27\""], ["Resolution", "2560 × 1440"], ["Panel", "IPS"], ["Ports", "HDMI, DisplayPort, USB-C"], ["Stand", "Height adjustable, pivot"]] }),
    ] },
    { slug: "accessories", name: "Accessories", image: "keyboard-mouse", desc: "Keyboards, mice, storage, bags and more.", products: [
      item({ slug: "wireless-keyboard-mouse", name: "Wireless keyboard & mouse set", desc: "Quiet, reliable wireless combo.", price: 35000, availability: "In stock", images: ["keyboard-mouse"], specs: [["Connection", "2.4GHz USB receiver"], ["Layout", "Full size, US"], ["Power", "AA batteries"]] }),
      item({ slug: "external-hdd-1tb", name: "External hard drive 1TB", desc: "Portable USB storage for backups.", price: 65000, availability: "In stock", images: ["hdd"], specs: [["Capacity", "1TB"], ["Interface", "USB 3.0"], ["Compatibility", "Windows and macOS"]] }),
      item({ slug: "laptop-backpack", name: "Laptop backpack", desc: "Padded bag for laptops up to 15.6\".", price: 28000, availability: "In stock", images: ["backpack"], specs: [["Fits", "Laptops up to 15.6\""], ["Material", "Water-resistant polyester"], ["Compartments", "3"]] }),
      item({ slug: "usb-flash-64gb", name: "USB flash drive 64GB", desc: "Fast and compact storage.", price: 9000, availability: "In stock", images: ["usb"], specs: [["Capacity", "64GB"], ["Interface", "USB 3.2"]] }),
    ] },
  ] },
  { slug: "cybersecurity", name: "Cybersecurity", short: "Security", image: "security-home", desc: "Antivirus, endpoint protection and security solutions.", subs: [
    { slug: "antivirus", name: "Home Antivirus", image: "security-home", desc: "Protection for personal computers and phones.", products: [
      item({ slug: "kaspersky-standard", name: "Kaspersky Standard", desc: "Essential antivirus protection, 1–5 devices.", price: 25000, availability: "In stock", images: ["security-home"], specs: [["Devices", "1 device (more on request)"], ["Term", "1 year"], ["Platforms", "Windows, macOS, Android, iOS"], ["Delivery", "Licence key"]] }),
      item({ slug: "kaspersky-plus", name: "Kaspersky Plus", desc: "Antivirus plus VPN and performance tools.", price: 38000, availability: "In stock", images: ["security-home"], specs: [["Devices", "1 device (more on request)"], ["Term", "1 year"], ["Includes", "Unlimited VPN, performance tools"], ["Delivery", "Licence key"]] }),
      item({ slug: "kaspersky-premium", name: "Kaspersky Premium", desc: "Complete protection with identity safety.", price: 52000, availability: "In stock", images: ["security-home"], specs: [["Devices", "1 device (more on request)"], ["Term", "1 year"], ["Includes", "VPN, password manager, identity protection"], ["Delivery", "Licence key"]] }),
    ] },
    { slug: "business-security", name: "Business Security", image: "security-business", desc: "Endpoint protection for organizations.", products: [
      item({ slug: "kaspersky-small-office", name: "Kaspersky Small Office Security", desc: "For small businesses of 5–25 users.", price: null, availability: "Available on order", images: ["security-business"], specs: [["Users", "5–25"], ["Term", "1 or 2 years"], ["Includes", "File server protection"]] }),
      item({ slug: "kaspersky-endpoint-business", name: "Kaspersky Endpoint Security for Business", desc: "Central management for company devices.", price: null, availability: "Available on order", images: ["security-business"], specs: [["Users", "From 10"], ["Management", "Central cloud console"], ["Term", "1 to 3 years"]] }),
    ] },
  ] },
  { slug: "software", name: "Software & Licences", short: "Software", image: "software-office", desc: "Microsoft products, productivity tools and genuine licences.", subs: [
    { slug: "microsoft-365", name: "Microsoft 365", image: "software-office", desc: "Word, Excel, Outlook, Teams and cloud storage.", products: [
      item({ slug: "microsoft-365-personal", name: "Microsoft 365 Personal", desc: "For one person, yearly subscription.", price: 95000, availability: "In stock", images: ["software-office"], specs: [["Users", "1"], ["Term", "1 year"], ["Apps", "Word, Excel, PowerPoint, Outlook"], ["Cloud storage", "1TB OneDrive"]] }),
      item({ slug: "microsoft-365-business-standard", name: "Microsoft 365 Business Standard", desc: "Office apps, business email and Teams.", price: null, availability: "Available on order", images: ["software-office"], specs: [["Users", "Per user"], ["Term", "Monthly or yearly"], ["Includes", "Business email, Teams, Office apps"]] }),
    ] },
    { slug: "windows", name: "Windows", image: "software-os", desc: "Genuine Windows operating system licences.", products: [
      item({ slug: "windows-11-home", name: "Windows 11 Home", desc: "For personal and home computers.", price: 160000, availability: "In stock", images: ["software-os"], specs: [["Licence", "Perpetual, 1 PC"], ["Edition", "Home"], ["Delivery", "Licence key"]] }),
      item({ slug: "windows-11-pro", name: "Windows 11 Pro", desc: "For business computers with extra security.", price: 230000, availability: "In stock", images: ["software-os"], specs: [["Licence", "Perpetual, 1 PC"], ["Edition", "Pro"], ["Includes", "BitLocker, remote desktop"], ["Delivery", "Licence key"]] }),
    ] },
  ] },
  { slug: "it-support", name: "IT Support & Services", short: "IT Services", image: "service-setup", desc: "Installation, troubleshooting, maintenance and consulting.", subs: [
    { slug: "installation", name: "Installation & Setup", image: "service-setup", desc: "Getting your devices and software ready to use.", products: [
      service({ slug: "computer-setup", name: "Computer setup", desc: "Unboxing, setup and software installation.", images: ["service-setup"], specs: [["Where", "On site or at our office"], ["Includes", "Windows updates, Office, antivirus, data transfer"]] }),
      service({ slug: "network-setup", name: "Network setup", desc: "Wi-Fi and office network installation.", images: ["service-network"], specs: [["Where", "On site"], ["Includes", "Router, switch and Wi-Fi configuration"]] }),
    ] },
    { slug: "maintenance", name: "Repair & Maintenance", image: "service-repair", desc: "Keeping your technology running smoothly.", products: [
      service({ slug: "troubleshooting-repair", name: "Troubleshooting & repair", desc: "Diagnosis and repair of hardware and software.", images: ["service-repair"], specs: [["Where", "At our office or on site"], ["Includes", "Diagnosis report before any repair"]] }),
      service({ slug: "maintenance-contract", name: "Maintenance contract", desc: "Regular check-ups for business devices.", images: ["service-maintenance"], specs: [["Frequency", "Monthly or quarterly"], ["Includes", "Health checks, updates, priority support"]] }),
    ] },
  ] },
];

export const findCategory = (slug: string) => catalog.find((c) => c.slug === slug);

export type ProductEntry = Product & { category: Category; sub: Sub };
export const allProducts: ProductEntry[] = catalog.flatMap((category) =>
  category.subs.flatMap((sub) => sub.products.map((p) => ({ ...p, category, sub }))),
);
export const findProduct = (slug: string) => allProducts.find((p) => p.slug === slug);

export const formatRWF = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}`;
export { productImage };
