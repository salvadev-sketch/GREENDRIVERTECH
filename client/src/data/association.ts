/** Association content. Edit this file to change the association pages; nothing else needs to change. */
export const association = {
  name: "GREEN DRIVE TECH NETWORK ASSOCIATION",
  tagline: "Battery-electric (BEV) and hybrid (HEV) vehicles: know-how, parts and trusted service.",
  focus: "We work on battery-electric vehicles (BEV) and hybrid vehicles (HEV) only.",
  founded: "17 December 2026",
  founders: 22,
  // TODO(owner): the members have not given a vision or a mission yet. Replace these two lines when they do.
  vision: "[VISION: to be written by the association]",
  mission: "[MISSION: to be written by the association]",
  address: "Kigali City, Rwanda",
  openingHours: "Every day, 8:30 AM to 9:00 PM",
};

/** Switch before sharing the site: true once every member holds the RTB certificate (last exam 29 Dec 2026). */
export const MEMBERS_CERTIFIED = true;
export const membersStatement = MEMBERS_CERTIFIED
  ? "Our members are RTB-certified EV and hybrid technicians."
  : "Our members are EV and hybrid technicians completing their training at an RTB-registered school.";

export interface Activity { title: string; text: string }

export const activities: Activity[] = [
  { title: "Advice", text: "We explain how HEV and BEV vehicles work, to car owners and to technicians who work on converted cars." },
  { title: "Technical guidance", text: "We guide technicians and enthusiasts on working safely and correctly on BEV and HEV vehicles." },
  { title: "Research", text: "These vehicles are new in Rwanda, so we study how they behave here and share what we learn." },
  { title: "Protecting buyers", text: "We help buyers avoid tampered cars, for example cars with boosters or a rolled-back odometer." },
  { title: "Parts sourcing", text: "We look for cheap spare-parts markets and connect people who need parts with those who hold them." },
  { title: "Maintenance", text: "We offer maintenance services for BEV and HEV vehicles through Green Drive Tech Garage." },
];

export interface Leader { name: string; role: string }

/** Names and roles only. Do not add phone numbers here: this list is public. */
export const leaders: Leader[] = [
  { name: "MBARUBUKEYE Saidi", role: "Chairperson" },
  { name: "NTEZIMANA Omer", role: "Vice Chairperson" },
  { name: "AHISHAKIYE Salvator", role: "Secretary and Developer" },
  { name: "Moise NIYOMUGABO", role: "Treasurer" },
  { name: "NSANA BAKATA Claude", role: "Advisor" },
  { name: "Niyonkuru Hadjati", role: "Advisor" },
  { name: "IRAGUHA Julien", role: "Advisor" },
  { name: "MUGABE Jean Aime", role: "IT Manager, social media" },
];
