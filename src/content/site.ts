// Every company fact and all page wording live here, and only here.
// Set a fact to null while it is unconfirmed: it stays off the page.

export const site = {
  name: "Vijay Veer Roadmaster",
  otherName: "Vijay Veer Roadmasters",
  legalName: "Vijay Veer Roadmaster Ltd",
  companyNumber: "17458638",
  registeredIn: "England and Wales",
  address: { street: "33 Stanier Street", town: "Stoke-on-Trent", postcode: "ST4 3LL" },
  base: "Stoke-on-Trent, Staffordshire",
  phone: { text: "07443 785200", link: "tel:+447443785200" },
  email: "vijayveerroadmasters@gmail.com",
  hours: "24 hours a day, 7 days a week",
  url: "https://vijayveerroadmasters.co.uk",
  title: "Vijay Veer Roadmaster | Van haulage and courier across the UK",
  description:
    "Van haulage, freight and courier work from any UK postcode to any other, 24 hours a day. Based in Stoke-on-Trent. Get a quote by phone or online.",
};

export const services = [
  {
    id: "haulage",
    name: "Road haulage",
    text: "A whole van for your load. We collect from your site and drive straight to the delivery address.",
    action: "Price a haulage job",
    picture: "White Luton van on the motorway before sunrise",
  },
  {
    id: "freight",
    name: "Freight transport",
    text: "Pallets, crates and part loads moved between suppliers, warehouses and customers.",
    action: "Price a freight job",
    picture: "Pallets ready to load behind the Sprinter XLWB",
  },
  {
    id: "courier",
    name: "Courier and deliveries",
    text: "Smaller or time-sensitive consignments, collected and handed over at the door, day or night.",
    action: "Price a delivery",
    picture: "Parcels stacked beside the small van",
  },
  {
    id: "logistics",
    name: "Logistics support",
    text: "Regular runs or one-off jobs planned around your collection times and delivery slots.",
    action: "Plan a regular run",
    picture: "Four white vans travelling along glowing routes",
  },
] as const;

export type ServiceName = (typeof services)[number]["name"];

interface Van {
  id: "small" | "large" | "van" | "luton";
  name: string;
  picture: string;
  text: string;
  /** Only sizes the client has confirmed, or the maker publishes for the exact model. */
  size: { length: string; height: string } | null;
}

export const vans: Van[] = [
  {
    id: "small",
    name: "Small",
    picture: "van-small",
    text: "For parcels, tools and urgent single items. Easy to park at the door.",
    size: null,
  },
  {
    id: "large",
    name: "Large",
    picture: "van-large",
    text: "For pallets, stock and equipment that need a high roof.",
    size: null,
  },
  {
    id: "van",
    name: "Extra large",
    picture: "van-extra-large",
    text: "Mercedes-Benz Sprinter XLWB. The van we use most, for long and bulky loads.",
    size: { length: "7.37 m long", height: "2.7 m high" },
  },
  {
    id: "luton",
    name: "Luton",
    picture: "van-luton",
    text: "A big square box for furniture, moves and light, bulky goods.",
    size: null,
  },
];

/** How long enquiries are kept, for the privacy notice. Example: "12 months". */
export const enquiriesKeptFor: string | null = null;

/** The live build stops while anything is listed here. See scripts/check-facts.ts. */
export const waitingFor: string[] = [
  "The client's yes to the design and logo",
  "The client's yes to the four services",
  ...(enquiriesKeptFor ? [] : ["How long enquiries are kept (enquiriesKeptFor)"]),
];
