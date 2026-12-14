export const PHONE_DISPLAY = "+250 789 283 820";
export const PHONE_TEL = "tel:+250789283820";
export const whatsappUrl = (text = "Hello IPAC Technologies, I would like to make an inquiry.") =>
  `https://wa.me/250789283820?text=${encodeURIComponent(text)}`;
