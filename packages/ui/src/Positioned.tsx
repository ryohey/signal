// div props and styles for positioned elements
export type PositionedProps = React.HTMLAttributes<HTMLDivElement> & {
  top?: number
  left?: number
  right?: number
  bottom?: number
  width?: number
  height?: number
}

export const Positioned: React.FC<PositionedProps> = ({
  top,
  left,
  right,
  bottom,
  width,
  height,
  style,
  children,
  ...props
}) => {
  return (
    <div
      {...props}
      style={{
        position: "absolute",
        top,
        left,
        right,
        bottom,
        width,
        height,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
