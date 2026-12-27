import { PrimaryButton } from "@signal-app/ui"
import { useToast } from "dialog-hooks"
import type { FC } from "react"
import { Localized, useLocalization } from "../../localize/useLocalization"

export const CopyTextForm: FC<{ text: string }> = ({ text }) => {
  const toast = useToast()
  const localized = useLocalization()

  const onClick = () => {
    navigator.clipboard.writeText(text)
    toast.success(localized["copied"])
  }

  return (
    <div style={{ display: "flex", flexGrow: "1" }}>
      <input
        style={{
          flexGrow: 1,
          border: "none",
          borderRadius: "0.2rem",
          padding: "0.5rem 1rem",
          fontSize: "0.8rem",
          outline: "none",
          marginRight: "0.5rem",
        }}
        type="text"
        value={text}
        readOnly
        onFocus={(e) => {
          e.target.select()
        }}
      />
      <div>
        <PrimaryButton onClick={onClick}>
          <Localized name="copy" />
        </PrimaryButton>
      </div>
    </div>
  )
}
