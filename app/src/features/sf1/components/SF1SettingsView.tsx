import styled from "@emotion/styled"
import {
  Button,
  DialogContent,
  DialogSectionTitle,
  Label,
  Select,
  TextField,
} from "@signal-app/ui"
import { type FC, useState } from "react"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import {
  getSF1Mirrors,
  normalizeCDNUrl,
  type SF1CDN,
} from "../../../services/sf1Settings"
import { useSF1CDN } from "../hooks/useSF1CDN"
import { SF1CacheDialog } from "./SF1CacheDialog"

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 24rem;
`

const Text = styled.div`
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--color-text-secondary);
`

const ErrorText = styled(Text)`
  color: var(--color-red);
`

const CustomUrlField: FC<{
  url: string
  onChange: (url: string) => void
}> = ({ url, onChange }) => {
  const [isValid, setIsValid] = useState(true)
  return (
    <Label>
      <Localized name="sf1-cdn-custom-description" />
      {/* Committed on blur, since half an address is another server */}
      <TextField
        key={url}
        type="url"
        defaultValue={url}
        aria-invalid={!isValid}
        spellCheck={false}
        onBlur={(e) => {
          const normalized = normalizeCDNUrl(e.currentTarget.value)
          setIsValid(normalized !== null)
          if (normalized !== null && normalized !== url) {
            onChange(normalized)
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur()
          }
        }}
        style={{ marginTop: "0.5rem", width: "100%" }}
      />
      {!isValid && (
        <ErrorText role="alert" style={{ marginTop: "0.5rem" }}>
          <Localized name="sf1-cdn-invalid" />
        </ErrorText>
      )}
    </Label>
  )
}

const CDNSelect: FC = () => {
  const { cdn, setCDN } = useSF1CDN()
  const localized = useLocalization()

  const handleChange = (type: SF1CDN["type"]) =>
    setCDN(
      // Starts with the address in use, which shows what one looks like
      type === "custom" ? { type, url: getSF1Mirrors(cdn)[0] } : { type },
    )

  return (
    <>
      <Label>
        <Localized name="sf1-cdn" />
        <Select
          value={cdn.type}
          onChange={(e) =>
            handleChange(e.currentTarget.value as SF1CDN["type"])
          }
          style={{ marginTop: "0.5rem" }}
        >
          <option value="jsdelivr">jsDelivr (cdn.jsdelivr.net)</option>
          <option value="unpkg">UNPKG (unpkg.com)</option>
          <option value="custom">{localized["sf1-cdn-custom"]}</option>
        </Select>
      </Label>
      {cdn.type === "custom" && (
        <CustomUrlField
          url={cdn.url}
          onChange={(url) => setCDN({ type: "custom", url })}
        />
      )}
    </>
  )
}

export const SF1SettingsView: FC = () => {
  const [isCacheOpen, setIsCacheOpen] = useState(false)
  return (
    <>
      <DialogSectionTitle>sf1</DialogSectionTitle>
      <DialogContent>
        <Column>
          <Text>
            <Localized name="sf1-description" />{" "}
            <a
              href="https://soundfont.one"
              target="_blank"
              rel="noreferrer"
              style={{ color: "inherit" }}
            >
              soundfont.one
            </a>
          </Text>
          <CDNSelect />
          <Button
            type="button"
            onClick={() => setIsCacheOpen(true)}
            style={{
              alignSelf: "flex-start",
              border: "1px solid var(--color-divider)",
            }}
          >
            <Localized name="downloaded-instruments" />…
          </Button>
        </Column>
      </DialogContent>
      <SF1CacheDialog
        open={isCacheOpen}
        onClose={() => setIsCacheOpen(false)}
      />
    </>
  )
}
