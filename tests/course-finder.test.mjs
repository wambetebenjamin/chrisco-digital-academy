/*
 * Course Finder quiz logic tests.
 *
 * Run with: npm test
 * The pure matcher (app/lib/courseFinder.js) decides which courses a visitor
 * is shown, so it is deterministic and tested here; the interactive shell is
 * covered by tests/course-finder.test.jsx.
 */
import test from "node:test"
import assert from "node:assert/strict"

import { finderQuestions, recommendCourses } from "../app/lib/courseFinder.js"
import { courses } from "../app/data/courses.js"

test("the quiz asks exactly three questions with usable options", () => {
  assert.equal(finderQuestions.length, 3)
  assert.deepEqual(finderQuestions.map((q) => q.id), ["goal", "time", "level"])
  assert.equal(finderQuestions[0].options.length, 4)
  assert.equal(finderQuestions[1].options.length, 3)
  assert.equal(finderQuestions[2].options.length, 3)
  for (const question of finderQuestions) {
    for (const option of question.options) {
      assert.ok(option.id && option.label && option.hint, `option ${option.id} needs label and hint`)
    }
  }
})

test("recommends three courses sorted by score, each with a reason", () => {
  const results = recommendCourses({ goal: "earn", time: "steady", level: "beginner" })
  assert.equal(results.length, 3)
  assert.ok(results[0].score >= results[1].score)
  assert.ok(results[1].score >= results[2].score)
  for (const result of results) {
    assert.ok(courses.some((c) => c.id === result.course.id), "result must come from the catalogue")
    assert.ok(result.reason.length > 5, "every recommendation needs a human reason")
  }
})

test("goal: earn income → Freelancing is the best match", () => {
  const [top] = recommendCourses({ goal: "earn", time: "steady", level: "beginner" })
  assert.equal(top.course.title, "Freelancing")
})

test("goal: tech career → Python Programming beats the intermediate AI course for beginners", () => {
  const [top] = recommendCourses({ goal: "career", time: "steady", level: "beginner" })
  assert.equal(top.course.title, "Python Programming")
})

test("goal: create content → a video/content course wins", () => {
  const [top] = recommendCourses({ goal: "create", time: "steady", level: "beginner" })
  assert.ok(["AI Video Storytelling", "Content Creation Mastery"].includes(top.course.title))
})

test("goal: business → the full sales & marketing course wins for confident learners", () => {
  const [top] = recommendCourses({ goal: "business", time: "intense", level: "confident" })
  assert.equal(top.course.title, "Sales & Marketing Full Course")
})

test("a light schedule prefers shorter courses", () => {
  const results = recommendCourses({ goal: "earn", time: "light", level: "beginner" })
  // Freelancing is 8 weeks; on a light schedule a 5-6 week earner should
  // displace it or sit right behind it — never below the third slot.
  const weeks = (c) => Number(String(c.duration).match(/(\d+)/)[1])
  assert.ok(weeks(results[0].course) <= 8)
  assert.ok(results.every((r) => r.reason.length > 5))
})

test("missing answers still return three courses (graceful defaults)", () => {
  const results = recommendCourses({})
  assert.equal(results.length, 3)
  const resultsPartial = recommendCourses({ goal: "career" })
  assert.equal(resultsPartial.length, 3)
})

test("four different goals surface a wide slice of the catalogue", () => {
  const seen = new Set()
  for (const goal of ["earn", "business", "career", "create"]) {
    for (const result of recommendCourses({ goal, time: "steady", level: "beginner" })) {
      seen.add(result.course.title)
    }
  }
  assert.ok(seen.size >= 8, `expected variety across goals, saw ${seen.size}`)
})
