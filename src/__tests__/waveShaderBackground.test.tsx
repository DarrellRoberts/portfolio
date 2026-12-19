import "@testing-library/jest-dom"
import { render, screen, waitFor } from "@testing-library/react"
import { WaveShaderBackground } from "@/components/background/WaveShaderBackground"

jest.mock("@/components/background/WaveShaderCanvas", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-wave-canvas" />,
}))

describe("WaveShaderBackground", () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
  })

  it("renders a fixed non-overflowing background container when WebGL is supported", async () => {
    HTMLCanvasElement.prototype.getContext = jest
      .fn()
      .mockReturnValue({}) as unknown as typeof HTMLCanvasElement.prototype.getContext

    render(<WaveShaderBackground />)

    const container = await screen.findByTestId("wave-shader-background")
    expect(container).toBeInTheDocument()
    expect(container).toHaveAttribute("aria-hidden", "true")
    expect(container).toHaveClass(
      "fixed",
      "inset-0",
      "-z-10",
      "pointer-events-none",
      "overflow-hidden",
    )
    expect(container.className).not.toContain("w-screen")
    expect(container.className).not.toContain("100vw")
  })

  it("falls back cleanly to null when WebGL is unavailable", async () => {
    HTMLCanvasElement.prototype.getContext = jest
      .fn()
      .mockReturnValue(null) as unknown as typeof HTMLCanvasElement.prototype.getContext

    render(<WaveShaderBackground />)

    await waitFor(() => {
      expect(
        screen.queryByTestId("wave-shader-background"),
      ).not.toBeInTheDocument()
    })
  })
})
