const containerStyle = {
  position: "absolute",
  right: 0,
  top: 0,
  pointerEvents: "none",
  background: "black",
  color: "#00ffd3",
  opacity: 0.5,
  zIndex: 999999,
  padding: "0.25em 0.5em",
  fontSize: "0.7rem",
  fontFamily: "Consolas, monospace",
} as const

export const BuildInfo = () => {
  const env = process.env["NODE_ENV"]
  if (env === "production") {
    return <></>
  }
  return <div style={containerStyle}>{env}</div>
}
