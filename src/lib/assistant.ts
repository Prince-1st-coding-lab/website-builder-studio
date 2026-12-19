type ProductContext = { name: string; description: string; specs: [string, string][] };

export function assistantReply(q: string, product?: ProductContext) {
  const s = q.toLowerCase();
  const about = product ? ` Regarding ${product.name}: ${product.description}${product.specs.length ? ` Key specifications: ${product.specs.slice(0, 5).map(([k, v]) => `${k}: ${v}`).join("; ")}.` : ""}` : "";
  if (s.includes("laptop")) return `We can help you choose a laptop. What will you mainly use it for: business, university, design, or everyday tasks? You can also share your preferred budget.${about}`;
  if (s.includes("compare") || s.includes("difference")) return `I can help compare the options. Tell me which features matter most, such as performance, memory, storage, portability or price.${about}`;
  if (s.includes("suitable") || s.includes("right for me") || s.includes("recommend")) return `To check whether this is suitable, tell me what you plan to use it for and your budget. I can use the product details shown here to guide you.${about}`;
  if (s.includes("kaspersky") || s.includes("antivirus")) return "IPAC can assist with Kaspersky security solutions for individuals and businesses. Tell me how many devices you want to protect, and whether this is for home or business use.";
  if (s.includes("quotation") || s.includes("quote")) return `Certainly. Please share the product or service you need, quantity, and your contact details. Our sales team can follow up with a formal quotation.${about}`;
  if (s.includes("support") || s.includes("problem") || s.includes("technical")) return `I can help you get started. Please describe the device, the problem you are experiencing, and any error message. For complex issues, I can direct you to our technical team.${about}`;
  if (s.includes("price") || s.includes("cost")) return `Prices and stock can change. Please tell me your quantity and our IPAC team can confirm the latest price and availability.${about}`;
  return `Thanks for contacting IPAC Technologies. I can help with products, software licences, cybersecurity and IT services. For current availability and pricing, our team can confirm the details.${about}`;
}

export const quickQuestions = [
  ["Choose a laptop", "I need help choosing a laptop"],
  ["Kaspersky licences", "I want to know about Kaspersky"],
  ["Request a quotation", "I need a product quotation"],
  ["Technical support", "I need technical support"],
] as const;
