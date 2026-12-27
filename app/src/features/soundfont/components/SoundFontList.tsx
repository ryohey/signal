import { useTheme } from "@emotion/react"
import type { SoundFontFile } from "@signal-app/core"
import { Button, CircularProgress, RadioButton } from "@signal-app/ui"
import Color from "color"
import { useToast } from "dialog-hooks"
import RemoveIcon from "mdi-react/RemoveIcon"
import { type FC, useState } from "react"
import { useSoundFont } from "../hooks/useSoundFont"

export const SoundFontList: FC = () => {
  const { files, selectedSoundFontId, load, removeSoundFont } = useSoundFont()
  const [isLoading, setIsLoading] = useState(false)
  const theme = useTheme()
  const toast = useToast()

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        marginBottom: "1rem",
        overflowY: "auto",
      }}
    >
      {files.map((file) => (
        <SoundFontRow
          key={file.id}
          isSelected={file.id === selectedSoundFontId}
          item={file}
          onClick={async () => {
            setIsLoading(true)
            try {
              await load(file.id)
            } catch (e) {
              toast.error((e as Error).message)
            }
            setIsLoading(false)
          }}
          onClickDelete={async () => {
            await removeSoundFont(file.id)
          }}
        />
      ))}
      {isLoading && (
        <div
          style={{
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            top: 0,
            left: 0,
            backgroundColor: Color(theme.backgroundColor).alpha(0.5).toString(),
            color: "var(--color-text)",
            width: "100%",
            height: "100%",
            zIndex: 1,
          }}
        >
          <CircularProgress />
        </div>
      )}
    </div>
  )
}

interface SoundFontRowProps {
  item: SoundFontFile
  isSelected: boolean
  onClick: () => void
  onClickDelete: () => void
}

const SoundFontRow: FC<SoundFontRowProps> = ({
  item,
  isSelected,
  onClick,
  onClickDelete,
}) => {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <RadioButton
        label={item.name}
        isSelected={isSelected}
        onClick={onClick}
      />
      {item.id >= 0 && (
        <Button
          style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}
          onClick={onClickDelete}
        >
          <RemoveIcon
            style={{ width: "1rem", color: "var(--color-text-secondary)" }}
          />
        </Button>
      )}
    </div>
  )
}
