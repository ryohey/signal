import { css } from "@emotion/react"
import { SignInError, type SignInProvider } from "@signal-app/api"
import { Alert } from "@signal-app/ui"
import AppleIcon from "mdi-react/AppleIcon"
import GithubIcon from "mdi-react/GithubIcon"
import { type FC, useEffect, useState } from "react"
import GoogleIcon from "../images/icons/google.svg"
import { Localized } from "../localize/useLocalization"
import { cloud } from "../services/cloud"

const PROVIDERS = [
  { id: "google", label: "sign-in-with-google", Icon: GoogleIcon },
  { id: "github", label: "sign-in-with-github", Icon: GithubIcon },
  { id: "apple", label: "sign-in-with-apple", Icon: AppleIcon },
] as const satisfies readonly { id: SignInProvider; [key: string]: unknown }[]

const providerButtonStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--color-divider);
  background: inherit;
  color: inherit;
  font: inherit;
  min-height: 3rem;
  min-width: 14rem;
  cursor: pointer;

  &:hover {
    background: var(--color-highlight);
  }

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`

export interface SignInButtonsProps {
  /** Opens the window of the provider */
  onClick: (provider: SignInProvider) => Promise<void>
}

export const SignInButtons: FC<SignInButtonsProps> = ({ onClick }) => {
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<
    "popup-blocked" | "other-provider" | "sign-in-failed" | null
  >(null)

  useEffect(() => {
    // Safari blocks the window when this is not done before the click
    cloud?.auth.prepareSignIn().then(() => setIsReady(true))
  }, [])

  const signIn = async (provider: SignInProvider) => {
    setError(null)
    try {
      await onClick(provider)
    } catch (e) {
      const reason = e instanceof SignInError ? e.reason : "unknown"
      if (reason !== "cancelled") {
        console.error(e)
        setError(reason === "unknown" ? "sign-in-failed" : reason)
      }
    }
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "1rem",
        margin: "1rem 0",
      }}
    >
      {PROVIDERS.map(({ id, label, Icon }) => (
        <button
          css={providerButtonStyle}
          key={id}
          type="button"
          disabled={!isReady}
          onClick={() => signIn(id)}
        >
          <Icon />
          <Localized name={label} />
        </button>
      ))}
      {error !== null && (
        <Alert severity="warning" role="alert">
          <Localized name={error} />
        </Alert>
      )}
    </div>
  )
}
