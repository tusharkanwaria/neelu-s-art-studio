// Contact and payment details shown on the website. Edit these once and redeploy.
// TODO(Tushar): replace the placeholders with Mummy's real details.
export const site = {
  artistName: "Neelu Kanwaria",
  email: "neelu@example.com",
  // WhatsApp / phone number with country code, digits only (e.g. "919876543210")
  whatsapp: "919876543210",
  phoneDisplay: "+91 98765 43210",
  location: "Rajasthan, India",
  instagram: "", // e.g. "neelukanwaria" — leave empty to hide
  // UPI ID that buyers pay to (e.g. "neelu@okicici"). Leave empty to hide UPI payment.
  upiId: "",
};

export const whatsappLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const upiLink = (amount: number, note: string) =>
  `upi://pay?${new URLSearchParams({
    pa: site.upiId,
    pn: site.artistName,
    am: String(amount),
    cu: "INR",
    tn: note.slice(0, 50),
  }).toString()}`;
