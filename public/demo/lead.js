export const WHATSAPP = "917756858857";
export const MAX_PROBLEM = 1500;
const MAX_FIELD = 80;
const MORE = "… (more by email)";

const clean = (s) => {
  const v = String(s ?? "").trim();
  return v ? v.slice(0, MAX_FIELD) : "-";
};

export function buildWhatsAppUrl(problem, name, org) {
  let p = String(problem ?? "").trim();
  if (p.length > MAX_PROBLEM) p = p.slice(0, MAX_PROBLEM - MORE.length).trimEnd() + MORE;
  const msg = `Hi Active Mirror, I'd like a demo.\n\nProblem: ${p}\nName: ${clean(name)}\nOrganisation: ${clean(org)}`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
}
