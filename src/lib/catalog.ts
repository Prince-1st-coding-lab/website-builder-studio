export type Product = { name: string; desc: string; icon: string };
export type Sub = { slug: string; name: string; desc: string; icon: string; products: Product[] };
export type Category = { slug: string; name: string; desc: string; icon: string; subs: Sub[] };

const p = (name: string, desc: string, icon: string): Product => ({ name, desc, icon });

export const catalog: Category[] = [
  { slug: "computers", name: "Computers & IT Equipment", icon: "💻", desc: "Laptops, desktops, monitors, accessories and business hardware.", subs: [
    { slug: "laptops", name: "Laptops", icon: "💻", desc: "Business, education and professional laptops.", products: [
      p("HP ProBook 450", "15.6\" business laptop, Intel Core i5, 8GB RAM, 512GB SSD.", "💻"),
      p("Lenovo ThinkPad E14", "14\" durable laptop for professionals, Core i7, 16GB RAM.", "💻"),
      p("Dell Latitude 3440", "Reliable everyday business laptop with long battery life.", "💻"),
      p("HP 250 G9", "Affordable laptop for students and everyday tasks.", "💻") ] },
    { slug: "desktops", name: "Desktop Computers", icon: "🖥️", desc: "Reliable desktops and all-in-one computers.", products: [
      p("HP ProDesk 400", "Compact office desktop, Core i5, 8GB RAM.", "🖥️"),
      p("Dell OptiPlex 7010", "Business tower for demanding office work.", "🖥️"),
      p("Lenovo IdeaCentre AIO 3", "24\" all-in-one computer for home and office.", "🖥️") ] },
    { slug: "monitors", name: "Monitors", icon: "🖵", desc: "Office, design and dual-screen monitors.", products: [
      p("Dell 24\" P2422H", "Full HD IPS monitor with adjustable stand.", "🖵"),
      p("HP V22 21.5\"", "Everyday Full HD monitor.", "🖵"),
      p("Lenovo ThinkVision 27\"", "Large screen for productivity and design.", "🖵") ] },
    { slug: "accessories", name: "Accessories", icon: "⌨️", desc: "Keyboards, mice, storage, bags and more.", products: [
      p("Wireless keyboard & mouse set", "Quiet, reliable wireless combo.", "⌨️"),
      p("External hard drive 1TB", "Portable USB storage for backups.", "💾"),
      p("Laptop backpack", "Padded bag for laptops up to 15.6\".", "🎒"),
      p("USB flash drive 64GB", "Fast and compact storage.", "🔌") ] },
  ] },
  { slug: "cybersecurity", name: "Cybersecurity", icon: "🛡️", desc: "Antivirus, endpoint protection and security solutions.", subs: [
    { slug: "antivirus", name: "Home Antivirus", icon: "🛡️", desc: "Protection for personal computers and phones.", products: [
      p("Kaspersky Standard", "Essential antivirus protection, 1–5 devices.", "🛡️"),
      p("Kaspersky Plus", "Antivirus plus VPN and performance tools.", "🛡️"),
      p("Kaspersky Premium", "Complete protection with identity safety.", "🛡️") ] },
    { slug: "business-security", name: "Business Security", icon: "🔒", desc: "Endpoint protection for organizations.", products: [
      p("Kaspersky Small Office Security", "For small businesses of 5–25 users.", "🔒"),
      p("Kaspersky Endpoint Security for Business", "Central management for company devices.", "🔒") ] },
  ] },
  { slug: "software", name: "Software & Licences", icon: "▤", desc: "Microsoft products, productivity tools and genuine licences.", subs: [
    { slug: "microsoft-365", name: "Microsoft 365", icon: "📊", desc: "Word, Excel, Outlook, Teams and cloud storage.", products: [
      p("Microsoft 365 Personal", "For one person, yearly subscription.", "📊"),
      p("Microsoft 365 Business Standard", "Office apps, business email and Teams.", "📊") ] },
    { slug: "windows", name: "Windows", icon: "🪟", desc: "Genuine Windows operating system licences.", products: [
      p("Windows 11 Home", "For personal and home computers.", "🪟"),
      p("Windows 11 Pro", "For business computers with extra security.", "🪟") ] },
  ] },
  { slug: "it-support", name: "IT Support & Services", icon: "⚙", desc: "Installation, troubleshooting, maintenance and consulting.", subs: [
    { slug: "installation", name: "Installation & Setup", icon: "🔧", desc: "Getting your devices and software ready to use.", products: [
      p("Computer setup", "Unboxing, setup and software installation.", "🔧"),
      p("Network setup", "Wi-Fi and office network installation.", "📶") ] },
    { slug: "maintenance", name: "Repair & Maintenance", icon: "🛠️", desc: "Keeping your technology running smoothly.", products: [
      p("Troubleshooting & repair", "Diagnosis and repair of hardware and software.", "🛠️"),
      p("Maintenance contract", "Regular check-ups for business devices.", "📋") ] },
  ] },
];

export const findCategory = (slug: string) => catalog.find((c) => c.slug === slug);
