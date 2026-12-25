/*
 * Course Finder — the 3-question quiz that matches a visitor to courses.
 *
 * Pure, deterministic logic (no AI, no cost): each answer adds weight to
 * courses, the catalogue is scored, and the top 3 come back with a short,
 * honest reason built from the visitor's own answers. Used by
 * app/components/CourseFinder.js on the home page; covered by
 * tests/course-finder.test.mjs.
 */
// NOTE: .js extensions are required here so this module loads under plain
// `node --test` (Node's ESM resolver is strict); Next and Vitest resolve both.
import { courses } from "../data/courses.js"

export const finderQuestions = [
  {
    id: "goal",
    question: "What do you want to do first?",
    options: [
      { id: "earn", label: "Earn income online", hint: "Freelance, clients, passive income" },
      { id: "business", label: "Grow a business or brand", hint: "Sell, market, get known" },
      { id: "career", label: "Build a tech career", hint: "Code, AI, software" },
      { id: "create", label: "Create content & video", hint: "Grow an audience on social" },
    ],
  },
  {
    id: "time",
    question: "How much time can you give it each week?",
    options: [
      { id: "light", label: "2-3 hours", hint: "Around work, school or family" },
      { id: "steady", label: "4-6 hours", hint: "A solid weekly routine" },
      { id: "intense", label: "7+ hours", hint: "I'm going all in" },
    ],
  },
  {
    id: "level",
    question: "How much do you already know?",
    options: [
      { id: "beginner", label: "Complete beginner", hint: "New to digital skills" },
      { id: "some", label: "I know some basics", hint: "Done a few tutorials" },
      { id: "confident", label: "Confident already", hint: "Ready for intermediate level" },
    ],
  },
]

/* Goal → course-title weights. Titles must match app/data/courses.js exactly. */
const GOAL_WEIGHTS = {
  earn: {
    Freelancing: 5,
    "YouTube Automation": 4,
    "Print on Demand": 4,
    Ghostwriting: 4,
    "Affiliate Marketing": 4,
    Copywriting: 3,
    "Sales & Marketing Full Course": 2,
    "AI Literacy for Work & Productivity": 2,
  },
  business: {
    "Sales & Marketing Full Course": 5,
    "Digital Marketing": 4,
    "Personal Branding: Visibility Is Currency": 4,
    "Social Media Marketing": 3,
    "Email Marketing": 3,
    "Master Negotiation": 3,
    "Networking Like the Top 1%": 3,
    "Communicate Like a CEO": 3,
    "Content Creation Mastery": 2,
  },
  career: {
    "Python Programming": 5,
    "SWE & LLM Mastery": 5,
    Freelancing: 3,
    "AI Literacy for Work & Productivity": 3,
    "Communicate Like a CEO": 2,
    Copywriting: 2,
  },
  create: {
    "Content Creation Mastery": 5,
    "AI Video Storytelling": 5,
    "Social Media Marketing": 4,
    "YouTube Automation": 4,
    "Print on Demand": 3,
    "Personal Branding: Visibility Is Currency": 2,
  },
}

/* Experience answer → weight by the course's own level. */
const LEVEL_WEIGHTS = {
  beginner: { Beginner: 2, Intermediate: -1, "All Levels": 2 },
  some: { Beginner: 1, Intermediate: 2, "All Levels": 2 },
  confident: { Beginner: 0, Intermediate: 3, "All Levels": 2 },
}

/* Weekly-time answer → weight by course length (shorter fits a light week). */
const TIME_WEIGHTS = {
  light: { 5: 3, 6: 2, 8: 0 },
  steady: { 5: 1, 6: 1, 8: 1 },
  intense: { 5: 0, 6: 1, 8: 2 },
}

const GOAL_LABELS = {
  earn: "earn income online",
  business: "grow a business or brand",
  career: "build a tech career",
  create: "create content and video",
}

const TIME_LABELS = {
  light: "a light weekly schedule",
  steady: "a steady weekly routine",
  intense: "an all-in schedule",
}

const LEVEL_LABELS = {
  beginner: "complete beginner-friendly",
  some: "good for your current basics",
  confident: "ready for your experience level",
}

function durationWeeks(course) {
  const match = String(course.duration || "").match(/(\d+)/)
  return match ? Number(match[1]) : 8
}

function buildReason(course, answers) {
  const parts = []
  const goalLabel = GOAL_LABELS[answers.goal]
  if (goalLabel && (GOAL_WEIGHTS[answers.goal]?.[course.title] || 0) >= 3) {
    parts.push(`Matches your goal: ${goalLabel}`)
  }
  const levelLabel = LEVEL_LABELS[answers.level]
  if (levelLabel && course.level !== "Intermediate") parts.push(levelLabel)
  else if (levelLabel) parts.push("A stretch course for your level")
  if (answers.time === "light") parts.push(`Only ${course.duration.toLowerCase()}`)
  if (parts.length === 0) parts.push(`${course.category} · ${course.duration}`)
  return parts.join(" · ")
}

/**
 * Score every course against the answers and return the top 3 with reasons.
 * Ties keep catalogue order, so results are deterministic for tests.
 * Missing answers simply contribute no weight — the quiz still returns 3.
 */
export function recommendCourses(answers = {}, catalogue = courses) {
  const goalWeights = GOAL_WEIGHTS[answers.goal] || {}
  const levelWeights = LEVEL_WEIGHTS[answers.level] || {}
  const timeWeights = TIME_WEIGHTS[answers.time] || {}

  const scored = catalogue.map((course, index) => {
    const goalWeight = goalWeights[course.title] || 0
    const levelWeight = levelWeights[course.level] ?? 0
    const timeWeight = timeWeights[durationWeeks(course)] ?? 0
    return {
      course,
      score: goalWeight + levelWeight + timeWeight,
      reason: buildReason(course, answers),
      index,
    }
  })

  scored.sort((a, b) => b.score - a.score || a.index - b.index)
  return scored.slice(0, 3)
}
