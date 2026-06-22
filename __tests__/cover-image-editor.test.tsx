import { describe, it, expect } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import CoverImageEditor, {
  DEFAULT_CROP,
  applyCropStyle,
  cloudinaryCropUrl,
  type CoverCrop,
} from "@/components/editor/CoverImageEditor"

describe("CoverImageEditor exports", () => {
  it("exports DEFAULT_CROP with x=50, y=50, zoom=1", () => {
    expect(DEFAULT_CROP).toEqual({ x: 50, y: 50, zoom: 1 })
  })
})

describe("applyCropStyle", () => {
  it("returns default styles for null crop", () => {
    const { container, img } = applyCropStyle(null)
    expect(container).toEqual({ overflow: "hidden", position: "relative" })
    expect(img.objectPosition).toBe("50% 50%")
    expect(img.transform).toBe("scale(1)")
  })

  it("returns default styles for undefined crop", () => {
    const { img } = applyCropStyle(undefined)
    expect(img.objectPosition).toBe("50% 50%")
    expect(img.transform).toBe("scale(1)")
  })

  it("applies custom crop values", () => {
    const crop: CoverCrop = { x: 25, y: 75, zoom: 2 }
    const { img } = applyCropStyle(crop)
    expect(img.objectPosition).toBe("25% 75%")
    expect(img.transform).toBe("scale(2)")
    expect(img.transformOrigin).toBe("25% 75%")
  })

  it("clamps zoom to minimum of 1", () => {
    const crop: CoverCrop = { x: 50, y: 50, zoom: 0.5 }
    const { img } = applyCropStyle(crop)
    expect(img.transform).toBe("scale(1)")
  })

  it("sets transition on img", () => {
    const { img } = applyCropStyle(null)
    expect(img.transition).toBe("transform 0.2s ease")
  })
})

describe("cloudinaryCropUrl", () => {
  const cloudinaryUrl = "https://res.cloudinary.com/demo/image/upload/v123/photo.jpg"

  it("returns the original URL for non-Cloudinary URLs", () => {
    const result = cloudinaryCropUrl("https://example.com/img.jpg", null, 800, 450)
    expect(result).toBe("https://example.com/img.jpg")
  })

  it("returns the original URL for empty string", () => {
    const result = cloudinaryCropUrl("", null, 800, 450)
    expect(result).toBe("")
  })

  it("appends transform for Cloudinary URLs", () => {
    const result = cloudinaryCropUrl(cloudinaryUrl, null, 800, 450)
    expect(result).toContain("/image/upload/w_800,h_450,c_fill,f_auto,q_auto/")
  })

  it("scales dimensions by zoom factor", () => {
    const crop: CoverCrop = { x: 0, y: 0, zoom: 2 }
    const result = cloudinaryCropUrl(cloudinaryUrl, crop, 800, 450)
    expect(result).toContain("w_1600,h_900")
  })

  it("replaces /image/upload/ with transform", () => {
    const result = cloudinaryCropUrl(cloudinaryUrl, null, 800, 450)
    expect(result).not.toContain("/image/upload/v123")
    expect(result).toContain("/image/upload/w_800")
  })
})

describe("CoverImageEditor component", () => {
  const defaultProps = {
    imageUrl: "https://example.com/img.jpg",
    crop: DEFAULT_CROP,
    onChange: () => {},
  }

  it("renders the crop & zoom header", () => {
    render(<CoverImageEditor {...defaultProps} />)
    expect(screen.getByText("Crop & Zoom")).toBeDefined()
  })

  it("shows zoom level in header", () => {
    render(<CoverImageEditor {...defaultProps} />)
    expect(screen.getByText(/×1\.0/)).toBeDefined()
  })

  it("renders the output preview section", () => {
    render(<CoverImageEditor {...defaultProps} />)
    expect(screen.getByText("Output preview · 16:9")).toBeDefined()
  })

  it("renders the quick position grid", () => {
    render(<CoverImageEditor {...defaultProps} />)
    expect(screen.getByText("Quick position")).toBeDefined()
    expect(screen.getByText("⊕")).toBeDefined()
  })

  it("renders the zoom slider", () => {
    render(<CoverImageEditor {...defaultProps} />)
    const slider = document.querySelector('input[type="range"]')
    expect(slider).toBeDefined()
    expect(slider?.getAttribute("min")).toBe("1")
    expect(slider?.getAttribute("max")).toBe("4")
  })

  it("renders reset button", () => {
    render(<CoverImageEditor {...defaultProps} />)
    expect(screen.getByText("Reset")).toBeDefined()
  })

  it("toggles open/closed when clicking header", () => {
    render(<CoverImageEditor {...defaultProps} />)
    const header = screen.getByText("Crop & Zoom")
    expect(screen.getByText("Quick position")).toBeDefined()
    fireEvent.click(header)
    expect(screen.queryByText("Quick position")).toBeNull()
  })

  it("calls onChange when a preset is clicked", () => {
    const onChange = vi.fn()
    render(<CoverImageEditor {...defaultProps} onChange={onChange} />)
    fireEvent.click(screen.getByText("⊕"))
    expect(onChange).toHaveBeenCalledWith({ x: 50, y: 50, zoom: 1 })
  })

  it("calls onChange when zoom slider changes", () => {
    const onChange = vi.fn()
    render(<CoverImageEditor {...defaultProps} onChange={onChange} />)
    const slider = document.querySelector('input[type="range"]')!
    fireEvent.change(slider, { target: { value: "2" } })
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ zoom: 2 }))
  })

  it("shows the coordinate display", () => {
    render(<CoverImageEditor {...defaultProps} />)
    expect(screen.getByText(/50% 50%/)).toBeDefined()
  })

  it("renders the preview image", () => {
    render(<CoverImageEditor {...defaultProps} />)
    const images = document.querySelectorAll("img")
    expect(images.length).toBeGreaterThanOrEqual(2)
    expect(images[0].src).toBe("https://example.com/img.jpg")
  })
})
