export type CalculatorToken =
  | { type: "number"; value: number; position: number }
  | { type: "+" | "-" | "*" | "/" | "%" | "(" | ")"; position: number }

export type CalculatorResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; code: "malformed" | "division-by-zero"; error: string }

export type TokenizeResult =
  | { ok: true; tokens: CalculatorToken[] }
  | { ok: false; code: "malformed"; error: string }

const MALFORMED_ERROR = "That expression doesn't look complete."

/** Converts calculator input into normalized tokens without evaluating it. */
export function tokenize(expression: string): TokenizeResult {
  const tokens: CalculatorToken[] = []
  let position = 0

  while (position < expression.length) {
    const character = expression[position]
    if (character === undefined) break
    if (/\s/u.test(character)) {
      position += 1
      continue
    }

    if (/\d/u.test(character) || character === ".") {
      const start = position
      let hasDecimal = false
      let digitCount = 0

      while (position < expression.length) {
        const numericCharacter = expression[position]
        if (numericCharacter === undefined) break
        if (/\d/u.test(numericCharacter)) {
          digitCount += 1
          position += 1
          continue
        }
        if (numericCharacter === "." && !hasDecimal) {
          hasDecimal = true
          position += 1
          continue
        }
        break
      }

      if (digitCount === 0) return malformedTokenResult()
      const numericText = expression.slice(start, position)
      const value = Number(numericText)
      if (!Number.isFinite(value)) return malformedTokenResult()
      tokens.push({ type: "number", value, position: start })
      continue
    }

    const normalized = character === "−" || character === "–" ? "-" : character === "×" ? "*" : character === "÷" ? "/" : character
    if (normalized === "+" || normalized === "-" || normalized === "*" || normalized === "/" || normalized === "%" || normalized === "(" || normalized === ")") {
      tokens.push({ type: normalized, position })
      position += 1
      continue
    }

    return malformedTokenResult()
  }

  return { ok: true, tokens }
}

/** Parses normalized tokens and returns a value, or a calm typed error. */
export function parseTokens(tokens: CalculatorToken[]): CalculatorResult {
  if (tokens.length === 0) return malformedResult()

  let cursor = 0

  function peek(): CalculatorToken | undefined {
    return tokens[cursor]
  }

  function parseExpression(): CalculatorResult {
    let left = parseTerm()
    if (!left.ok) return left

    while (peek()?.type === "+" || peek()?.type === "-") {
      const operator = peek()
      if (!operator) break
      cursor += 1
      const right = parseTerm()
      if (!right.ok) return right
      left = combine(left, right, operator.type)
      if (!left.ok) return left
    }

    return left
  }

  function parseTerm(): CalculatorResult {
    let left = parseUnary()
    if (!left.ok) return left

    while (peek()?.type === "*" || peek()?.type === "/") {
      const operator = peek()
      if (!operator) break
      cursor += 1
      const right = parseUnary()
      if (!right.ok) return right
      left = combine(left, right, operator.type)
      if (!left.ok) return left
    }

    return left
  }

  function parseUnary(): CalculatorResult {
    const operator = peek()
    if (operator?.type === "-" || operator?.type === "+") {
      cursor += 1
      const operand = parseUnary()
      if (!operand.ok) return operand
      return operandValue(operator.type === "-" ? -operand.value : operand.value)
    }
    return parsePostfix()
  }

  function parsePostfix(): CalculatorResult {
    let value = parsePrimary()
    if (!value.ok) return value

    while (peek()?.type === "%") {
      if (!value.ok) return value
      cursor += 1
      value = operandValue(value.value / 100)
    }
    return value
  }

  function parsePrimary(): CalculatorResult {
    const token = peek()
    if (!token) return malformedResult()

    if (token.type === "number") {
      cursor += 1
      return operandValue(token.value)
    }

    if (token.type === "(") {
      cursor += 1
      const inner = parseExpression()
      if (!inner.ok) return inner
      if (peek()?.type !== ")") return malformedResult()
      cursor += 1
      return inner
    }

    return malformedResult()
  }

  const result = parseExpression()
  if (!result.ok) return result
  if (cursor !== tokens.length) return malformedResult()

  const normalized = normalizeNumber(result.value)
  if (!Number.isFinite(normalized)) return malformedResult()
  return { ok: true, value: normalized, formatted: formatNumber(normalized) }
}

/** Tokenizes and evaluates an expression without ever evaluating JavaScript code. */
export function evaluateExpression(expression: string): CalculatorResult {
  const tokenized = tokenize(expression)
  if (!tokenized.ok) return tokenized
  return parseTokens(tokenized.tokens)
}

/** Formats a calculator value consistently for displays and history. */
export function formatNumber(value: number): string {
  return Object.is(value, -0) ? "0" : String(normalizeNumber(value))
}

function combine(left: CalculatorResult, right: CalculatorResult, operator: string): CalculatorResult {
  if (!left.ok) return left
  if (!right.ok) return right

  if (operator === "+") return operandValue(left.value + right.value)
  if (operator === "-") return operandValue(left.value - right.value)
  if (operator === "*") return operandValue(left.value * right.value)
  if (right.value === 0) return { ok: false, code: "division-by-zero", error: "Can't divide by zero" }
  return operandValue(left.value / right.value)
}

function operandValue(value: number): CalculatorResult {
  if (!Number.isFinite(value)) return malformedResult()
  // Calculator math is rounded to 12 significant digits to hide binary floating-point noise.
  return { ok: true, value: normalizeNumber(value), formatted: formatNumber(normalizeNumber(value)) }
}

function normalizeNumber(value: number): number {
  if (value === 0) return 0
  return Number(value.toPrecision(12))
}

function malformedResult(): CalculatorResult {
  return { ok: false, code: "malformed", error: MALFORMED_ERROR }
}

function malformedTokenResult(): TokenizeResult {
  return { ok: false, code: "malformed", error: MALFORMED_ERROR }
}
