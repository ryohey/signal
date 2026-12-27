import type { FC } from "react"

const textStyle = { color: "var(--color-text-secondary)" } as const

export const SignInSuccessPage: FC = () => {
  return (
    <div
      style={{
        textAlign: "center",
        padding: 20,
        borderRadius: 10,
        backgroundColor: "var(--color-background-dark)",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        maxWidth: "30rem",
        margin: "10rem auto",
      }}
    >
      <h1 style={{ color: "var(--color-theme)" }}>Authentication Successful</h1>
      <p style={textStyle}>You may now close this page.</p>
      <p style={textStyle}>Thank you for using signal.</p>
    </div>
  )
}
