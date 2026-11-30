import type { ReadyStudy, StudyPathway } from "./types";

export const READY_STUDIES: ReadyStudy[] = [
  {
    id: "book-john",
    pathway: "book-by-book",
    title: "The Gospel of John",
    purpose:
      "Follow John’s testimony about Jesus, His signs, and the invitation to believe in Him.",
    scope: "Study John’s 21 chapters in context, one selected passage at a time.",
    firstPassage: {
      bookName: "John",
      chapter: 1,
      verseStart: 1,
      verseEnd: 18,
      reference: "John 1:1–18",
    },
    isFallback: true,
  },
  {
    id: "book-mark",
    pathway: "book-by-book",
    title: "The Gospel of Mark",
    purpose:
      "Begin with how Mark introduces Jesus and connects His coming with John the Baptist’s ministry.",
    scope: "Start at the opening of Mark and study one passage at a time.",
    firstPassage: {
      bookName: "Mark",
      chapter: 1,
      verseStart: 1,
      verseEnd: 13,
      reference: "Mark 1:1–13",
    },
    isFallback: true,
  },
  {
    id: "book-ruth",
    pathway: "book-by-book",
    title: "Ruth",
    purpose: "Explore loss, loyalty, and Ruth’s decision to stay with Naomi.",
    scope: "Start at the opening of Ruth and study one passage at a time.",
    firstPassage: {
      bookName: "Ruth",
      chapter: 1,
      verseStart: 1,
      verseEnd: 18,
      reference: "Ruth 1:1–18",
    },
    isFallback: true,
  },
];

export const getStudiesForPathway = (
  studies: ReadyStudy[],
  pathway: StudyPathway | null,
) => studies.filter((study) => study.pathway === pathway);

export const findStudy = (studies: ReadyStudy[], id: string | null) =>
  studies.find((study) => study.id === id) ?? null;
