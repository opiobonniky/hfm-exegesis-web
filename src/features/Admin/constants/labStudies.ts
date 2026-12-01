export const LAB_STUDY_PATHWAYS = {
  "reading-plan": "Reading Plan",
  "book-by-book": "Book by Book",
  topical: "Topical Study",
  survey: "Bible Survey",
} as const;

export const LAB_STUDY_STATUSES = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
} as const;

export const LAB_EDITOR_STEPS = ["Study Details", "Sessions", "Review"] as const;

export const LAB_STUDY_PLACEHOLDERS = {
  "reading-plan": {
    title: "Select a reading plan to use its title",
    purpose: "e.g. Build a habit of reading Scripture and reflecting on a focus passage.",
    scope: "e.g. Three daily readings, each with one passage for deeper study.",
  },
  "book-by-book": {
    title: "e.g. The Gospel of John",
    purpose: "e.g. Follow John’s testimony about Jesus.",
    scope: "e.g. Two starter sessions in John 1.",
  },
  topical: {
    title: "e.g. Learning to Pray",
    purpose: "e.g. Explore what Scripture teaches about prayer.",
    scope: "e.g. Three passages on how to pray, persistence, and thanksgiving.",
  },
  survey: {
    title: "e.g. The Story of the Bible",
    purpose: "e.g. Trace creation, promise, and restoration.",
    scope: "e.g. Three key passages from Genesis to Revelation.",
  },
} satisfies Record<keyof typeof LAB_STUDY_PATHWAYS, { title: string; purpose: string; scope: string }>;
