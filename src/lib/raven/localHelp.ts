/**
 * Everyday help from outside the app, for the box at the bottom of every page
 * (bobdub, 28 December 2026). RealHelp in RavenPanel.tsx is the only place that
 * shows it, under the urgent help and never with it when words sound like danger.
 *
 * Links were checked on the services' own sites on 28 December 2026. How, and
 * the few that need a person to look, are in docs/everyday-help.md. No phone numbers or opening hours, because
 * those change and the service's own page always has the right ones.
 */
export type HelpPlace = "nz" | "au" | "uk" | "us" | "ca" | "other"

export interface HelpLink {
  name: string
  href: string
  about: string
}

export interface HelpTopic {
  topic: string
  links: readonly HelpLink[]
}

export const HELP_PLACES: readonly { id: HelpPlace; label: string }[] = [
  { id: "nz", label: "New Zealand" },
  { id: "au", label: "Australia" },
  { id: "uk", label: "United Kingdom" },
  { id: "us", label: "United States" },
  { id: "ca", label: "Canada" },
  { id: "other", label: "Somewhere else" },
]

const MONEY = "Money and budgeting"
const PARENTING = "Parenting and family"
const CARS = "Cars and mechanics"
const LEARNING = "Learning"
const WORK = "Finding work"
const HOME = "Home and food"
const LEGAL = "Your rights"
const UNSURE = "Not sure who to ask"

export const LOCAL_HELP: Record<Exclude<HelpPlace, "other">, readonly HelpTopic[]> = {
  nz: [
    { topic: MONEY, links: [{ name: "MoneyTalks", href: "https://www.moneytalks.co.nz/introducing-moneytalks/", about: "A free, confidential helpline for budgeting, debt and money worries." }] },
    { topic: PARENTING, links: [{ name: "Parent Help", href: "https://www.parenthelp.org.nz", about: "A parenting helpline, courses and articles, for parents, caregivers and whānau." }] },
    { topic: CARS, links: [{ name: "Motor Trade Association", href: "https://mta.org.nz/find-members", about: "Find a member garage near you, for repairs or a Warrant of Fitness." }] },
    { topic: LEARNING, links: [{ name: "Literacy Aotearoa", href: "https://www.literacy.org.nz", about: "Reading, writing, maths, computer and driving theory courses, free for citizens and permanent residents." }] },
    { topic: WORK, links: [{ name: "Tahatū Career Navigator", href: "https://tahatu.govt.nz", about: "Job hunting, training and career ideas, from the government." }] },
    { topic: HOME, links: [{ name: "Tenancy Services", href: "https://www.tenancy.govt.nz", about: "Rent, bonds, repairs and what a landlord has to do." }] },
    { topic: LEGAL, links: [{ name: "Community Law", href: "https://communitylaw.org.nz/our-law-centres/", about: "Free legal help near you, mainly for people without much money." }] },
    { topic: UNSURE, links: [{ name: "Citizens Advice Bureau", href: "https://www.cab.org.nz", about: "Free, confidential advice on almost anything, and where to go next." }] },
  ],
  au: [
    { topic: MONEY, links: [{ name: "National Debt Helpline", href: "https://ndh.org.au", about: "Free, confidential help with debt and bills, by phone or chat." }] },
    { topic: PARENTING, links: [{ name: "Raising Children Network", href: "https://raisingchildren.net.au/grown-ups/services-support/services-families/helplines", about: "The parent helpline for every state and territory." }] },
    { topic: CARS, links: [{ name: "Motoring clubs", href: "https://www.aaa.asn.au/about-the-aaa/our-members/", about: "The club for your state or territory is a good place to ask about a garage." }] },
    { topic: LEARNING, links: [{ name: "Reading Writing Hotline", href: "https://www.readingwritinghotline.edu.au", about: "Free help for adults to find classes in reading, writing and basic maths." }] },
    { topic: WORK, links: [{ name: "Workforce Australia", href: "https://www.workforceaustralia.gov.au", about: "Jobs, training and local job help, from the government." }] },
    { topic: LEGAL, links: [{ name: "Community Legal Centres", href: "https://clcs.org.au/legal-help", about: "Find a local centre. The help is mostly free." }] },
    { topic: `${HOME}, or not sure who to ask`, links: [{ name: "Ask Izzy", href: "https://askizzy.org.au", about: "Search near you for housing, meals, money help, health and more." }] },
  ],
  uk: [
    { topic: MONEY, links: [{ name: "MoneyHelper", href: "https://www.moneyhelper.org.uk/", about: "Free budgeting tools and help with bills, debt, benefits and pensions, backed by the government." }] },
    {
      topic: PARENTING,
      links: [
        { name: "Family Lives", href: "https://www.familylives.org.uk/how-we-can-help/confidential-helpline/", about: "A free, confidential family helpline for England and Wales." },
        { name: "Children First", href: "https://www.childrenfirst.org.uk/get-support/support-line", about: "A free support line for families in Scotland." },
      ],
    },
    { topic: CARS, links: [{ name: "The Motor Ombudsman", href: "https://businesses.themotorombudsman.org/", about: "Find an accredited garage by postcode." }] },
    { topic: LEARNING, links: [{ name: "GOV.UK skills courses", href: "https://www.gov.uk/improve-english-maths-it-skills", about: "English, maths and computer courses in England, often free." }] },
    { topic: WORK, links: [{ name: "Find a job", href: "https://www.gov.uk/find-a-job", about: "The government’s job search for England, Scotland and Wales. It says where to look in Northern Ireland." }] },
    { topic: HOME, links: [{ name: "Shelter", href: "https://england.shelter.org.uk/get_help", about: "Free housing advice for England, with a link to Scotland’s." }] },
    {
      topic: `${LEGAL}, or not sure who to ask`,
      links: [
        { name: "Citizens Advice", href: "https://www.citizensadvice.org.uk/contact-us", about: "England and Wales." },
        { name: "Citizens Advice Scotland", href: "https://www.cas.org.uk/get-advice", about: "Free and confidential." },
        { name: "Advice NI", href: "https://www.adviceni.net", about: "Northern Ireland." },
      ],
    },
  ],
  us: [
    { topic: MONEY, links: [{ name: "Consumer Financial Protection Bureau", href: "https://www.consumerfinance.gov/ask-cfpb/what-is-credit-counseling-en-1451/", about: "How to find a credit counselor for budgeting and debt. Some charge, so ask first." }] },
    { topic: PARENTING, links: [{ name: "National Parent & Youth Helpline", href: "https://parentsanonymous.org/helplines", about: "Free and confidential, day or night, by call, text or chat." }] },
    { topic: CARS, links: [{ name: "AAA Approved Auto Repair", href: "https://www.aaa.com/autorepair", about: "Find an approved repair shop near you. You don’t have to be a member to look." }] },
    { topic: LEARNING, links: [{ name: "National Literacy Directory", href: "https://www.nld.org/about", about: "Local reading, English, high school equivalency and family learning programs." }] },
    { topic: WORK, links: [{ name: "USA.gov jobs", href: "https://www.usa.gov/jobs", about: "Finding a job, free training and unemployment help." }] },
    { topic: LEGAL, links: [{ name: "USA.gov legal aid", href: "https://www.usa.gov/legal-aid", about: "Free or low-cost legal help." }] },
    { topic: `${HOME}, or not sure who to ask`, links: [{ name: "211", href: "https://www.211.org", about: "Confidential local help with food, housing, bills, health and more." }] },
  ],
  ca: [
    { topic: MONEY, links: [{ name: "Financial Consumer Agency", href: "https://www.canada.ca/en/financial-consumer-agency/services/debt/debt-help.html", about: "How to find a credit counsellor for budgeting and debt. Some charge, so ask first." }] },
    { topic: PARENTING, links: [{ name: "Families Canada", href: "https://familiescanada.ca/find-family-resource-centre/", about: "A map of family centres. It’s still being filled in, so try 211 if yours isn’t there." }] },
    { topic: CARS, links: [{ name: "CAA", href: "https://www.caa.ca/services/find-your-club/", about: "Find your regional club, then ask about its approved auto repair shops." }] },
    { topic: LEARNING, links: [{ name: "ABC Life Literacy", href: "https://abclifeliteracy.ca/improve-your-skills/", about: "Free help at an adult learning centre near you." }] },
    { topic: WORK, links: [{ name: "Canada.ca jobs", href: "https://www.canada.ca/en/services/jobs/opportunities.html", about: "Job Bank, training and Employment Insurance, from the government." }] },
    { topic: LEGAL, links: [{ name: "Legal aid", href: "https://www.cba.org/For-The-Public/Legal-Resources/Legal-Links/Legal-Aid", about: "The legal aid office for each province and territory." }] },
    { topic: `${HOME}, or not sure who to ask`, links: [{ name: "211", href: "https://211.ca", about: "Free, confidential local help with food, housing, health, work and more." }] },
  ],
}

/** Useful in any country, so shown under every place. */
export const HELP_ANYWHERE: readonly HelpTopic[] = [
  { topic: PARENTING, links: [{ name: "UNICEF Parenting", href: "https://www.unicef.org/parenting/", about: "Tips by age, from babies up." }] },
  { topic: "Fixing things", links: [{ name: "iFixit", href: "https://www.ifixit.com/Guide", about: "Step-by-step repair guides, cars included." }, { name: "Repair Café", href: "https://www.repaircafe.org/en/visit/", about: "Volunteers near you who help mend clothes, bikes and things from around the house, free." }] },
  { topic: LEARNING, links: [{ name: "LearnFree", href: "https://www.learnfree.org/", about: "Free lessons in computers, everyday maths, writing, money and job hunting." }, { name: "Khan Academy", href: "https://www.khanacademy.org", about: "Free lessons in maths, science and money." }] },
]

const ZONES: readonly [HelpPlace, RegExp][] = [
  ["nz", /^(Pacific\/(Auckland|Chatham)|Antarctica\/McMurdo|NZ.*)$/],
  ["au", /^Australia\//],
  ["uk", /^(Europe\/(London|Belfast)|GB.*)$/],
  ["ca", /^(Canada\/.*|America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Yellowknife|Iqaluit|Inuvik|Dawson|Dawson_Creek|Fort_Nelson|Creston|Swift_Current|Cambridge_Bay|Rankin_Inlet|Resolute|Thunder_Bay|Nipigon|Rainy_River|Pangnirtung|Atikokan|Blanc-Sablon))$/],
  ["us", /^(US\/.*|Pacific\/Honolulu|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Nome|Metlakatla|Yakutat|Adak|Menominee|Indianapolis|Louisville|(Indiana|Kentucky|North_Dakota)\/.*))$/],
]

/** Where the list starts, from the device's own clock. Nothing is looked up, sent or kept. */
export function guessPlace(zone = Intl.DateTimeFormat().resolvedOptions().timeZone): HelpPlace {
  return ZONES.find(([, z]) => z.test(zone ?? ""))?.[0] ?? "other"
}
