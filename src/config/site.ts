// Contact, payment and policy text shown on the website. Edit once and redeploy.
// Only promise what she actually offers.
export const site = {
  artistName: "Neelu Kanwaria",
  email: "neelu.kanwaria77@gmail.com",
  // WhatsApp / phone number with country code, digits only (e.g. "919876543210")
  whatsapp: "919460548517",
  phoneDisplay: "+91 94605 48517",
  // A second number from her CV (calls only). Empty hides it.
  phone2: "918209693293",
  phone2Display: "+91 82096 93293",
  location: "Jaipur, Rajasthan",
  instagram: "neelukanwaria",
  // UPI ID buyers pay to (e.g. "neelu@okicici"). Empty hides UPI payment.
  upiId: "",
  // How soon she usually replies to a buy request.
  replyTime: "within two days",
  // Shown on every artwork page under "Delivery and payment".
  delivery:
    "Neelu agrees delivery with you before you pay: how the work is packed, where it ships, and when it arrives. Payment is by UPI, or bank transfer for buyers outside India.",
  // Leave empty to hide. Write her real policy, e.g. "Returns accepted within 7 days if the work arrives damaged."
  returns: "",
  // Set to true only if she signs a certificate of authenticity for every work.
  certificateOfAuthenticity: false,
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
