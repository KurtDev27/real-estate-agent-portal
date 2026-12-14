export const key = "estate-portfolio-v1";
export const now = (offset = 0) =>
  new Date(Date.now() + 28800000 + offset * 86400000)
    .toISOString()
    .slice(0, 16);
export const day = (offset = 0) => now(offset).slice(0, 10);
export const stamp = (s: string) =>
  new Date(s + (s.length === 10 ? "T00:00" : "") + "+08:00").toLocaleString(
    "en-US",
    {
      timeZone: "Asia/Manila",
      month: "short",
      day: "numeric",
      year: "numeric",
      ...(s.includes("T") ? { hour: "numeric", minute: "2-digit" } : {}),
    },
  );
export const available = "Available",
  statuses = [available, "Reserved", "Sold", "Needs verification"],
  types = ["Detached", "Townhouse"],
  stages = [
    "New",
    "Contacted",
    "Viewing",
    "Handed off for reservation",
    "Closed",
  ];
export const demo = {
  name: "Buyer Demo",
  email: "buyer.demo@example.com",
  message: "Available pa po ba ito? Ano ang financing options?",
};
export const featured = ["01", "02", "07"];
export const rooms = ["Living room", "Dining area", "Bedroom", "Kitchen"];
export const towns = [
  "Cabanatuan City",
  "Gapan City",
  "San Leonardo",
  "Santa Rosa",
  "San Jose City",
  "Cabiao",
];
const rows: [string, number, number, number, number, number, number, number][] =
  [
    ["Amara Residences", 0, 2500000, 0, 0, 3, 100, 65],
    ["Casa Verde", 1, 1850000, 1, 0, 2, 80, 48],
    ["Valencia Homes", 2, 3200000, 2, 0, 3, 120, 84],
    ["The Grand Meadows", 3, 4500000, 0, 1, 4, 165, 118],
    ["Bella Vista", 4, 2100000, 1, 0, 2, 85, 52],
    ["Monte Clara", 5, 3750000, 2, 2, 3, 132, 95],
    ["Sinag Homes", 2, 2750000, 2, 0, 3, 105, 72],
    ["Hiraya Court", 0, 2950000, 0, 0, 3, 98, 68],
    ["Malaya Park", 1, 3400000, 1, 3, 3, 114, 81],
    ["Silong Place", 3, 2400000, 2, 0, 2, 92, 54],
    ["Acacia Lane", 5, 3100000, 0, 0, 3, 119, 78],
    ["Liwayway Villas", 4, 4200000, 1, 1, 4, 150, 108],
  ];
export const names =
  "Mia Cruz|Paolo Santos|Dina Reyes|Noel Garcia|Liza Flores|Ben Ramos|Mara Diaz|Leo Perez|Ana Rivera|Jose Lim|Gina Aquino|Dan Lopez|Alma Tan|Ren Torres|Pia Salvador|Lito Mendoza|Ivy Chua|Emil Bautista|May Uy|Luis Sy".split(
    "|",
  );
export type Lead = {
  id: string;
  client: number;
  property: string;
  message: string;
  source: string;
  stage: string;
  last: string;
  notes: string;
  log: string[];
  review: boolean;
};
export type Task = {
  lead: string;
  time: string;
  purpose: string;
  result: string;
};
export type Visit = {
  lead: string;
  time: string;
  status: string;
  outcome: string;
};
export const defaultProfile = {
  company: "Your Company",
  name: "Your Agent Name",
  intro:
    "Tutulungan kitang magkumpara ng mga bahay sa Nueva Ecija. Sabihin mo lang ang budget at lugar na gusto mo.",
};
export function seed() {
  const homes = rows.map(
    ([name, town, price, dev, status, beds, lot, floor], i) => ({
      name,
      id: String(i + 1).padStart(2, "0"),
      town: towns[town],
      price,
      dev,
      status: statuses[status],
      beds,
      lot,
      floor,
      baths: beds - 1,
      parking: beds === 4 ? 2 : 1,
      photo: i + 1,
      type: types[+[2, 5, 6, 7].includes(i)],
      amenities: [
        "Pocket park, play area",
        "Community garden, walking paths",
        "Playground, covered court",
      ][dev],
      finance:
        "Cash or bank financing, subject to lender review. Ask about sample terms.",
      source: "Sample developer update",
      checked: day(-1),
      archived: false,
      log: [stamp(day(-1)) + " · " + statuses[status]],
    }),
  );
  const clients = names.map((name, i) => ({
    name,
    email: "sample" + (i + 1) + "@example.com",
  }));
  const leads: Lead[] = clients.slice(0, 10).map((_, client) => ({
    client,
    id: "IN-" + (1001 + client),
    property: ["02", "07", "03", "01", "05", "08", "10", "11", "02", ""][
      client
    ],
    message: [
      "May schedule po ba for viewing?",
      "Pwede bang makita ang bahay?",
      "May parking po ba?",
      "Kailan puwedeng bumisita?",
      "May ibang size po ba?",
      "Ano ang lot area?",
      "Pwede ba ang financing?",
      "Kumusta po ang lugar kapag umuulan?",
      "Available pa po ba?",
      "May bahay ba sa Gapan?",
    ][client],
    source: client % 2 ? "Messenger" : "Website",
    stage: client >= 8 ? "New" : client === 0 ? "Viewing" : "Contacted",
    last: day(-3),
    notes: "Sample internal note",
    review: false,
    log: [stamp(day(-3)) + " · Inquiry received"],
  }));
  const tasks: Task[] = [
    "Check availability",
    "Offer viewing times",
    "Verify parking",
    "Confirm visit details",
    "Follow up after tour",
    "Send lot details",
    "Check financing options",
    "Verify flood history",
  ].map((purpose, i) => ({
    purpose,
    lead: leads[i].id,
    time: day([-2, -1, 0, 0, 0, 1, 2, 3][i]) + "T" + (10 + i) + ":00",
    result: "",
  }));
  const visits: Visit[] = [
    "Confirmed",
    "Pending",
    "Pending",
    "Confirmed",
    "Completed",
  ].map((status, i) => ({
    status,
    lead: leads[i].id,
    time: day([1, 1, 2, 3, -1][i]) + "T" + [10, 14, 13, 15, 10][i] + ":00",
    outcome: i === 4 ? "Requested another size" : "",
  }));
  visits.forEach((v, i) =>
    leads[i].log.unshift(
      stamp(v.time) + " · Viewing " + v.status + " " + v.outcome,
    ),
  );
  return {
    homes,
    clients,
    leads,
    tasks,
    visits,
    developers: ["Developer A", "Developer B", "Developer C"],
    profile: { ...defaultProfile },
  };
}
export type Home = ReturnType<typeof seed>["homes"][number];
export const normalize = (x: string) =>
  x.trim().replace(/\s+/g, " ").toLowerCase();
export const active = (v: Visit) => ["Pending", "Confirmed"].includes(v.status);
export const bookable = (h?: Home) =>
  !!h && !h.archived && h.status === available;
