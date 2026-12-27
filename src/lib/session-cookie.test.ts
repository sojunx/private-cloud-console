import { describe, expect, it } from "vitest"
import { parseSessionCookie } from "./session-cookie"

describe("parseSessionCookie", () => {
  it("reads the email", () => {
    expect(parseSessionCookie('{"email":"a@b.com"}')).toBe("a@b.com")
  })
  it.each([
    undefined,
    "",
    "not json",
    "null",
    "{}",
    '{"email":1}',
    '{"email":"x"}',
  ])("returns null for %s", (raw) => {
    expect(parseSessionCookie(raw)).toBeNull()
  })
})
