import { describe, it, expect, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { ThemeProvider, useTheme } from "@/lib/theme/ThemeProvider"

function TestConsumer() {
  const { theme, toggleTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <button data-testid="toggle-btn" onClick={toggleTheme}>Toggle</button>
    </div>
  )
}

describe("ThemeProvider", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark")
    // Clear cookie
    document.cookie = "mpn_theme=; path=/; max-age=0"
  })

  it("renders children", () => {
    render(
      <ThemeProvider>
        <div data-testid="child">hello</div>
      </ThemeProvider>,
    )
    expect(screen.getByTestId("child")).toBeDefined()
  })

  it("defaults to light theme without cookie", () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    )
    expect(screen.getByTestId("theme-value").textContent).toBe("light")
  })

  it("uses initialTheme prop when provided", () => {
    render(
      <ThemeProvider initialTheme="dark">
        <TestConsumer />
      </ThemeProvider>,
    )
    expect(screen.getByTestId("theme-value").textContent).toBe("dark")
  })

  it("toggles theme on button click", () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    )
    expect(screen.getByTestId("theme-value").textContent).toBe("light")
    fireEvent.click(screen.getByTestId("toggle-btn"))
    expect(screen.getByTestId("theme-value").textContent).toBe("dark")
    fireEvent.click(screen.getByTestId("toggle-btn"))
    expect(screen.getByTestId("theme-value").textContent).toBe("light")
  })

  it("adds dark class to documentElement when dark", () => {
    render(
      <ThemeProvider initialTheme="dark">
        <TestConsumer />
      </ThemeProvider>,
    )
    expect(document.documentElement.classList.contains("dark")).toBe(true)
  })

  it("removes dark class from documentElement when light", () => {
    document.documentElement.classList.add("dark")
    render(
      <ThemeProvider initialTheme="light">
        <TestConsumer />
      </ThemeProvider>,
    )
    expect(document.documentElement.classList.contains("dark")).toBe(false)
  })

  it("throws when useTheme is used outside provider", () => {
    expect(() => render(<TestConsumer />)).toThrow(
      "useTheme must be used within a ThemeProvider",
    )
  })

  it("sets cookie when theme changes", () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>,
    )
    fireEvent.click(screen.getByTestId("toggle-btn"))
    expect(document.cookie).toContain("mpn_theme=dark")
  })
})
