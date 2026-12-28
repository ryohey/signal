import { Alert, Button, TextField } from "@signal-app/ui"
import { type FC, type FormEvent, useState } from "react"
import { Localized, useLocalization } from "../localize/useLocalization"
import { signInForReview } from "./apps"

/**
 * For the people who test the app for the stores of ChatGPT and Claude. They
 * need an account without a code from a phone or a mailbox. Everyone else only
 * sees a button.
 */
export const ReviewSignIn: FC = () => {
  const localized = useLocalization()
  const [isOpen, setIsOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<
    "review-wrong-password" | "sign-in-failed" | null
  >(null)

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)}>
        <Localized name="review-sign-in" />
      </Button>
    )
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsBusy(true)
    setError(null)
    try {
      const isRight = await signInForReview(password.trim())
      if (!isRight) {
        setError("review-wrong-password")
      }
    } catch (e) {
      console.error(e)
      setError("sign-in-failed")
    }
    setIsBusy(false)
  }

  return (
    <form onSubmit={onSubmit}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <TextField
          type="password"
          autoFocus
          aria-label={localized["review-password"]}
          placeholder={localized["review-password"]}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" disabled={isBusy || password === ""}>
          <Localized name="sign-in" />
        </Button>
      </div>
      {error !== null && (
        <Alert severity="warning" role="alert">
          <Localized name={error} />
        </Alert>
      )}
    </form>
  )
}
