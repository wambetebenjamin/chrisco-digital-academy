"use client"
import Link from "next/link"
import { useState } from "react"
import { finderQuestions, recommendCourses } from "../lib/courseFinder"
import { whatsappCourseLink } from "../data/org"

/*
 * Course Finder — 3 questions → top 3 courses with reasons and CTAs.
 * Logic lives in app/lib/courseFinder.js (pure, tested in Node); this file is
 * only the interactive shell. Every result card ends in an action:
 * Enroll now (Courses), WhatsApp with the course prefilled, or free handbook.
 */
export default function CourseFinder() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})

  const total = finderQuestions.length
  const done = step >= total
  const results = done ? recommendCourses(answers) : []

  function choose(questionId, optionId) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
    setStep((prev) => prev + 1)
  }

  function restart() {
    setAnswers({})
    setStep(0)
  }

  if (done) {
    return (
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <div
          className="card"
          style={{ padding: "26px 28px", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginBottom: 22, background: "var(--green-tint)", borderColor: "transparent" }}
        >
          <span className="pill pill-green">Your 3 matches</span>
          <p style={{ fontSize: 14, color: "var(--ink)", margin: 0, fontWeight: 600 }}>
            Answered in 30 seconds — pick one and start this week. Free to browse &amp; apply.
          </p>
          <button
            onClick={restart}
            className="link-arrow"
            style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}
          >
            Retake quiz <span className="arr">↻</span>
          </button>
        </div>

        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
          {results.map((result, i) => (
            <div
              key={result.course.id}
              className="card card-hover"
              style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className={i === 0 ? "pill pill-green" : "pill pill-soft"}>
                  {i === 0 ? "Best match" : `Match #${i + 1}`}
                </span>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--green-deep)" }}>
                  {result.course.category}
                </span>
              </div>
              <h3 style={{ fontSize: "1.06rem", fontWeight: 800, lineHeight: 1.3 }}>{result.course.title}</h3>
              <div style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600 }}>
                {result.course.level} · {result.course.duration}
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--muted)", margin: 0 }}>{result.reason}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto", paddingTop: 12 }}>
                <Link href="/courses" className="btn btn-green btn-sm" style={{ textDecoration: "none" }}>
                  Enroll now →
                </Link>
                <a
                  href={whatsappCourseLink(result.course.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ textDecoration: "none" }}
                >
                  WhatsApp us
                </a>
                <Link href="/library" className="btn btn-outline btn-sm" style={{ textDecoration: "none" }}>
                  Free handbook
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const question = finderQuestions[step]

  return (
    <div className="card" style={{ maxWidth: 720, margin: "0 auto", padding: "30px 30px 28px" }}>
      {/* Progress */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <span style={{ fontFamily: "var(--font-head)", fontSize: 11.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--green-deep)" }}>
          Question {step + 1} of {total}
        </span>
        <div style={{ display: "flex", gap: 6, marginLeft: "auto" }} aria-hidden>
          {finderQuestions.map((_, i) => (
            <span
              key={i}
              style={{
                width: 26,
                height: 5,
                borderRadius: 999,
                background: i <= step ? "var(--green)" : "var(--line)",
                transition: "background .2s ease",
              }}
            />
          ))}
        </div>
      </div>

      <h3 style={{ fontSize: "clamp(1.2rem, 2.5vw, 1.5rem)", fontWeight: 800, marginBottom: 6, lineHeight: 1.25 }}>
        {question.question}
      </h3>
      <p style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 20 }}>
        No sign-up needed — we match you in 30 seconds.
      </p>

      <div style={{ display: "grid", gap: 12 }}>
        {question.options.map((option) => (
          <button
            key={option.id}
            onClick={() => choose(question.id, option.id)}
            className="card card-hover"
            style={{
              padding: "15px 20px",
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              gap: 3,
              background: "#fff",
              font: "inherit",
            }}
            aria-label={`${question.question} — ${option.label}`}
          >
            <span style={{ fontWeight: 800, fontSize: 14.5, color: "var(--ink)" }}>{option.label}</span>
            <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{option.hint}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 18, gap: 12 }}>
        {step > 0 ? (
          <button
            onClick={() => setStep((prev) => Math.max(0, prev - 1))}
            className="link-arrow"
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, fontFamily: "inherit", color: "var(--muted)" }}
          >
            ← Back
          </button>
        ) : (
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
            19 courses · 7 tracks · 5-8 weeks each
          </span>
        )}
        <Link
          href="/courses"
          className="link-arrow"
          style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted)", textDecoration: "none" }}
        >
          Skip — browse all courses <span className="arr">→</span>
        </Link>
      </div>
    </div>
  )
}
