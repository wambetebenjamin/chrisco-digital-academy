import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import CourseFinder from "../app/components/CourseFinder"

describe("Course Finder quiz", () => {
  it("asks three questions and shows three matches with working CTAs", async () => {
    const user = userEvent.setup()
    render(<CourseFinder />)

    expect(screen.getByText("Question 1 of 3")).toBeTruthy()
    expect(screen.getByRole("link", { name: /Skip — browse all courses/i }).getAttribute("href")).toBe("/courses")

    // Q1 → goal, Q2 → time, Q3 → level
    await user.click(screen.getByRole("button", { name: /Earn income online/i }))
    expect(screen.getByText("Question 2 of 3")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: /4-6 hours/i }))
    expect(screen.getByText("Question 3 of 3")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: /Complete beginner/i }))

    // Results: three cards, best match first, each ending in a real action.
    expect(screen.getByText("Your 3 matches")).toBeTruthy()
    expect(screen.getByText("Best match")).toBeTruthy()
    expect(screen.getAllByRole("link", { name: /Enroll now/ })).toHaveLength(3)
    expect(screen.getAllByRole("link", { name: /WhatsApp us/ })).toHaveLength(3)
    expect(screen.getAllByRole("link", { name: /Free handbook/ })).toHaveLength(3)
    for (const link of screen.getAllByRole("link", { name: /WhatsApp us/ })) {
      expect(link.getAttribute("href")).toContain("wa.me")
      expect(link.getAttribute("href")).toContain("wa.me/254112272061")
    }
    expect(screen.getAllByRole("link", { name: /Enroll now/ })[0].getAttribute("href")).toBe("/courses")
  })

  it("goes back a question without losing the flow", async () => {
    const user = userEvent.setup()
    render(<CourseFinder />)

    await user.click(screen.getByRole("button", { name: /Grow a business or brand/i }))
    expect(screen.getByText("Question 2 of 3")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: /← Back/i }))
    expect(screen.getByText("Question 1 of 3")).toBeTruthy()
  })

  it("can be restarted after results", async () => {
    const user = userEvent.setup()
    render(<CourseFinder />)

    await user.click(screen.getByRole("button", { name: /Build a tech career/i }))
    await user.click(screen.getByRole("button", { name: /2-3 hours/i }))
    await user.click(screen.getByRole("button", { name: /Complete beginner/i }))
    expect(screen.getByText("Your 3 matches")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: /Retake quiz/i }))
    expect(screen.getByText("Question 1 of 3")).toBeTruthy()
  })
})
