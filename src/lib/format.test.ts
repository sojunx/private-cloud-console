import { describe, expect, it } from "vitest"
import { formatDate, initials, timeAgo } from "./format"

const now = new Date(Date.UTC(2026, 11, 27, 12, 0))
const ago = (ms: number) => new Date(now.getTime() - ms)

describe("format", () => {
  it("formats relative times", () => {
    expect(timeAgo(ago(10_000), now)).toBe("just now")
    expect(timeAgo(ago(5 * 60_000), now)).toBe("5 min ago")
    expect(timeAgo(ago(60 * 60_000), now)).toBe("1 hour ago")
    expect(timeAgo(ago(3 * 86_400_000), now)).toBe("3 days ago")
    expect(timeAgo(ago(40 * 86_400_000), now)).toBe("Nov 17, 2026")
  })
  it("formats dates and initials", () => {
    expect(formatDate(now)).toBe("Dec 27, 2026")
    expect(initials("Owner")).toBe("OW")
    expect(initials("Minh Nguyen")).toBe("MN")
  })
})
