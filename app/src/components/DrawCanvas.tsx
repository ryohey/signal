import { isNumber } from "lodash-es"
import { type CanvasHTMLAttributes, Component } from "react"

export interface DrawCanvasProps
  extends CanvasHTMLAttributes<HTMLCanvasElement> {
  draw: (ctx: CanvasRenderingContext2D) => void
}

export default class DrawCanvas extends Component<DrawCanvasProps> {
  private canvas: HTMLCanvasElement | undefined
  private ctx: CanvasRenderingContext2D | undefined

  override componentDidMount() {
    const ctx = this.canvas?.getContext("2d")
    if (ctx === null) {
      throw new Error("failed to getContext 2d")
    }
    this.ctx = ctx
    // The browser empties the canvas when the graphics process restarts
    this.canvas?.addEventListener("contextrestored", this.drawCanvas)
    this.drawCanvas()
  }

  override componentWillUnmount() {
    this.canvas?.removeEventListener("contextrestored", this.drawCanvas)
  }

  override componentDidUpdate() {
    this.drawCanvas()
  }

  drawCanvas = () => {
    const { canvas, ctx } = this
    if (!canvas || !ctx) {
      return
    }
    const { width, height, draw } = this.props
    const ratio = window.devicePixelRatio
    const pixelWidth = isNumber(width) ? Math.round(width * ratio) : undefined
    const pixelHeight = isNumber(height)
      ? Math.round(height * ratio)
      : undefined
    // Setting the size clears the canvas, so do it right before drawing
    if (pixelWidth !== undefined && canvas.width !== pixelWidth) {
      canvas.width = pixelWidth
    }
    if (pixelHeight !== undefined && canvas.height !== pixelHeight) {
      canvas.height = pixelHeight
    }
    ctx.save()
    ctx.scale(ratio, ratio)
    draw(ctx)
    ctx.restore()
  }

  override render() {
    const { width, height, draw: _draw, style, ...props } = this.props
    return (
      <canvas
        ref={(c) => {
          if (c) {
            this.canvas = c
          }
        }}
        {...props}
        style={{ ...style, width, height }}
      />
    )
  }
}
