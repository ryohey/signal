import { Button } from "@signal-app/ui"
import RemoveIcon from "mdi-react/RemoveIcon"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import { useSoundFont } from "../hooks/useSoundFont"

export const SoundFontScanPathList: FC = () => {
  const { scanPaths, addScanPath, removeScanPath, scanSoundFonts } =
    useSoundFont()

  const onClickAddButton = async () => {
    const path = await window.electronAPI.showOpenDirectoryDialog()
    if (path) {
      addScanPath(path)
    }
  }

  return (
    <>
      {scanPaths.length === 0 && (
        <p>
          <i>No scan paths</i>
        </p>
      )}
      {scanPaths.map((path) => (
        <ScanPathRow
          key={path}
          path={path}
          onClickDelete={() => removeScanPath(path)}
        />
      ))}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "1rem",
        }}
      >
        <Button onClick={onClickAddButton}>
          <Localized name="add" />
        </Button>
        <Button onClick={scanSoundFonts}>
          <Localized name="scan" />
        </Button>
      </div>
    </>
  )
}

interface ScanPathRowProps {
  path: string
  onClickDelete: () => void
}

const ScanPathRow: FC<ScanPathRowProps> = ({ path, onClickDelete }) => {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          fontSize: "0.8rem",
          color: "var(--color-text-secondary)",
        }}
        title={path}
      >
        {path}
      </span>
      <Button
        style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}
        onClick={onClickDelete}
      >
        <RemoveIcon
          style={{ width: "1rem", color: "var(--color-text-secondary)" }}
        />
      </Button>
    </div>
  )
}
