import { css, useTheme } from "@emotion/react"
import { IconButton, Menu, MenuItem } from "@signal-app/ui"
import { useToast } from "dialog-hooks"
import DotsHorizontalIcon from "mdi-react/DotsHorizontalIcon"
import type { FC } from "react"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import type { CloudSong } from "../cloudSongs"
import { useCloudFileList } from "../hooks/useCloudFile"

const containerStyle = css`
  display: flex;
  cursor: pointer;
  height: 2.5rem;
  overflow: hidden;

  &:hover {
    background: var(--color-background-secondary);
  }
`

const cellStyle = {
  display: "flex",
  alignItems: "center",
  padding: "0 1rem",
  boxSizing: "border-box",
} as const

// No room for the time next to the name on a narrow screen
export const dateCellStyle = css`
  width: 12rem;
  flex-shrink: 0;
  white-space: nowrap;

  .time {
    margin-left: 0.25em;
  }

  @media (max-width: 599px) {
    width: 8rem;

    .time {
      display: none;
    }
  }
`

export interface CloudFileRowProps {
  onClick: () => void
  song: CloudSong
  dateType: "created" | "updated"
}

export const CloudFileRow: FC<CloudFileRowProps> = ({
  song,
  onClick,
  dateType,
}) => {
  const theme = useTheme()
  const toast = useToast()
  const localized = useLocalization()
  const { deleteSong } = useCloudFileList()
  const date: Date = (() => {
    switch (dateType) {
      case "created":
        return song.createdAt
      case "updated":
        return song.updatedAt
    }
  })()
  const songName = song.name.length > 0 ? song.name : localized["untitled-song"]
  return (
    <div css={containerStyle} onClick={onClick}>
      <div style={{ ...cellStyle, overflow: "hidden", flexGrow: 1 }}>
        <span
          style={{
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            overflow: "hidden",
          }}
        >
          {songName}
        </span>
      </div>
      <div css={dateCellStyle} style={cellStyle}>
        <span>{date.toLocaleDateString()}</span>
        <span className="time">{date.toLocaleTimeString()}</span>
      </div>
      <div style={{ ...cellStyle, width: "4rem", flexShrink: 0 }}>
        <Menu
          trigger={
            <IconButton
              style={{
                marginLeft: "0.2em",
              }}
            >
              <DotsHorizontalIcon style={{ fill: theme.secondaryTextColor }} />
            </IconButton>
          }
        >
          <MenuItem
            onClick={async (e) => {
              e.stopPropagation()
              try {
                await deleteSong(song)
                toast.info(localized["song-deleted"])
              } catch (e) {
                console.error(e)
                toast.error(localized["song-delete-failed"])
              }
            }}
          >
            <Localized name="delete" />
          </MenuItem>
        </Menu>
      </div>
    </div>
  )
}
