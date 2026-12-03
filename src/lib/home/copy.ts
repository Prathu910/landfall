/**
 * The homepage's words, kept here so one test holds them to the voice rules
 * (`.agents/skills/migratelens-voice/SKILL.md`) and `BANNED_COPY`. Prices and
 * the founding count are never typed: they come from the live quote
 * (`OfferLine`). Numbers come from code; the only figures here are the
 * check's 4 steps and the 7-day correction and refund windows.
 */

/** A run of answer text, or a link inside it. */
export type Segment = string | { href: string; text: string };

export type HomeQuestion = { id: string; question: string; answer: Segment[] };

export const HOME_COPY = {
  hero: {
    eyebrow: "Australian skilled PR · 189, 190 and 491 visas",
    h1: "Enough points, but no invite yet?",
    lede: [
      "Check your points and get a result for the 189, 190 and 491, free and with no email.",
      "The full report counts the EOIs (Expressions of Interest) for your occupation that score above you, and shows what would change your result.",
    ],
    primary: "Check my points, free",
    secondary: "See a sample report",
    founder:
      "Made by a skilled migrant whose agency report said only “you qualify, submit and hope”.",
    dataLine: "From Home Affairs SkillSelect data to",
  },
  report: {
    h2: "What does the full report show?",
    crops: {
      queue: { h3: "How many EOIs score above me?" },
      cutoffs: { h3: "What were the last 189 cut-offs?" },
      losses: {
        h3: "Which dates will cost me points?",
        sentence:
          "The report finds these dates in the answers and says what each one changes.",
      },
      states: { h3: "What did each state invite at my points?" },
    },
    listHeading: "Everything in the full report",
    sampleLink: "Read the whole sample report",
  },
  round: {
    h2: "What happened in the last 189 round?",
    source: "Source: Home Affairs, SkillSelect invitation rounds.",
    cutoffs: "Every occupation’s 189 cut-offs",
    occupations: "Look up an occupation",
    states: "What each state invited",
  },
  steps: {
    h2: "How does it work?",
    items: [
      {
        title: "Answer the questions",
        text: "The check asks about your age, English, study, work and occupation in 4 short steps. You need no documents and no email.",
      },
      {
        title: "See your points and 3 results",
        text: "You get your points and a result for each of the 189, 190 and 491, from your occupation’s published data. This part is free.",
      },
      {
        title: "Get the full report",
        text: "It opens on screen as soon as it’s issued, and a PDF comes to your email. You have 7 days to correct your answers.",
      },
    ],
    guidePrompt: "New to skilled PR?",
    guideLink: "Read the step-by-step guide to the 189, 190 and 491",
  },
  founder: {
    eyebrow: "A note from the founder",
    h2: "Why I built MigrateLens",
    paragraphs: [
      "I went through Australian skilled migration myself. I paid an agency for a PR report, and all it told me was that I qualified: submit an EOI and hope.",
      "I wanted to know how many EOIs were ahead of me, what happened to EOIs like mine and which states were realistic for my profile.",
      "So I built that report from the data Home Affairs and the states publish. MigrateLens is independent, and it earns nothing from telling anyone what they want to hear.",
    ],
    signature: "The founder, a skilled migrant",
  },
  questions: { h2: "Questions" },
  final: {
    h2: "Start with your points",
    text: "The check takes 4 short steps and needs no documents or email.",
  },
} as const;

/** The homepage questions; `dataMonth` is the snapshot, "October 2026". */
export function homeQuestions(dataMonth: string): HomeQuestion[] {
  return [
    {
      id: "free",
      question: "Is the points check free?",
      answer: [
        "Yes. Your points and a result for each of the 189, 190 and 491 are free, with no email or account.",
      ],
    },
    {
      id: "cost",
      question: "What does the full report cost?",
      answer: [
        "It’s a one-off payment for one report, with a full refund within 7 days of issue. Founding readers get it free while places last. The current price and places left are under ",
        { href: "#report", text: "What does the full report show?" },
        ".",
      ],
    },
    {
      id: "results",
      question: "What do the results mean?",
      answer: [
        "For the 189, we compare your points with your occupation’s recent cut-offs and count the EOIs that score higher. For the 190 and 491, we look at what each state invited at or below your points with nomination. Both describe past rounds. The full report also checks the points-test basics and the state rules we’ve verified.",
      ],
    },
    {
      id: "eois",
      question: "Is one EOI one person?",
      answer: [
        "Not always. One person can lodge several EOIs, for different visas or states, so we count EOIs. SkillSelect publishes small counts as “<20”, which could be anything from 0 to 19, and we keep them as ranges.",
      ],
    },
    {
      id: "nomination",
      question: "Does state nomination add points?",
      answer: [
        "Yes: 5 points for a 190 nomination and 15 for a 491 nomination. Each state also sets its own rules, which the full report checks separately. The 491 is a provisional visa for regional Australia.",
      ],
    },
    {
      id: "data",
      question: "Where does the data come from?",
      answer: [
        `SkillSelect EOI data and invitation rounds to ${dataMonth}, published by Home Affairs, and each state’s own nomination pages. Round sizes, cut-offs and state rules can change at any time. `,
        { href: "/methodology/", text: "How we read the data" },
        ".",
      ],
    },
    {
      id: "answers",
      question: "Where do my answers go?",
      answer: [
        "The free check runs in your browser, and your answers stay there. We count anonymous page visits and which step of the check is reached, never your answers. When you claim or buy the full report, your answers and email go to our server to build it, and we don’t subscribe you to marketing. Our ",
        { href: "/privacy/", text: "privacy policy" },
        " says how long we keep them.",
      ],
    },
    {
      id: "advice",
      question: "Is this migration advice?",
      answer: [
        "No. MigrateLens gives general information from published data, and we aren’t registered migration agents. For advice on your own case, talk to a registered migration agent.",
      ],
    },
  ];
}
