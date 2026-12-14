import { describe, expect, it } from "vitest"
import { evaluateExpression, tokenize } from "./engine"

describe("calculator engine", () => {
  it.each([
    ["2 + 3", "5"],
    ["2 + 3 × 4", "14"],
    ["(2 + 3) × 4", "20"],
    ["20 ÷ 5 × 2", "8"],
    ["10 - 3 - 2", "5"],
  ])("applies precedence and left-to-right chaining for %s", (expression, result) => {
    expect(evaluateExpression(expression)).toMatchObject({ ok: true, formatted: result })
  })

  it.each([
    ["0.1 + 0.2", "0.3"],
    [".5 + .25", "0.75"],
    ["1.2 × 3.5", "4.2"],
    ["1 / 3", "0.333333333333"],
  ])("handles decimal math without display noise for %s", (expression, result) => {
    expect(evaluateExpression(expression)).toMatchObject({ ok: true, formatted: result })
  })

  it.each([
    ["-4 + 10", "6"],
    ["-(2 + 3)", "-5"],
    ["2 × -3", "-6"],
    ["--2", "2"],
    ["5 + -2", "3"],
  ])("supports unary signs for %s", (expression, result) => {
    expect(evaluateExpression(expression)).toMatchObject({ ok: true, formatted: result })
  })

  it.each([
    ["50%", "0.5"],
    ["200 × 10%", "20"],
    ["(25 + 75)%", "1"],
    ["5%%", "0.0005"],
  ])("treats percent as a postfix hundredths operator for %s", (expression, result) => {
    expect(evaluateExpression(expression)).toMatchObject({ ok: true, formatted: result })
  })

  it("normalizes human-readable operators", () => {
    expect(tokenize("2 − 6 ÷ 3 × 4")).toMatchObject({ ok: true })
    expect(evaluateExpression("2 − 6 ÷ 3 × 4")).toMatchObject({ ok: true, formatted: "-6" })
  })

  it.each(["", "2 +", "(2 + 3", "2 3", "2..3", ".", "hello", "2 + * 3", "()"])(
    "returns a malformed error for %j",
    (expression) => {
      expect(evaluateExpression(expression)).toMatchObject({ ok: false, code: "malformed" })
    },
  )

  it.each(["1 / 0", "2 ÷ (3 - 3)", "-4 / 0"])("reports division by zero for %s", (expression) => {
    expect(evaluateExpression(expression)).toEqual({
      ok: false,
      code: "division-by-zero",
      error: "Can't divide by zero",
    })
  })

  it("does not expose overflow as infinity", () => {
    const result = evaluateExpression("9".repeat(400) + " × 9")
    expect(result).toMatchObject({ ok: false, code: "malformed" })
  })
})
