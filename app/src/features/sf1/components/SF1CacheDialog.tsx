import styled from "@emotion/styled"
import { isRunningInElectron } from "@signal-app/core"
import {
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@signal-app/ui"
import { sumBy } from "lodash-es"
import MenuDownIcon from "mdi-react/MenuDownIcon"
import MenuUpIcon from "mdi-react/MenuUpIcon"
import { type FC, useState } from "react"
import { formatFileSize } from "../../../helpers/formatFileSize"
import {
  type LocalizationKey,
  Localized,
  useCurrentLanguage,
  useLocalization,
} from "../../../localize/useLocalization"
import {
  type CacheSort,
  type CacheSortKey,
  nextCacheSort,
  sortCachedInstruments,
} from "../entities/sortCachedInstruments"
import { useInstrumentCache } from "../hooks/useInstrumentCache"
import { Message } from "./parts"

const TableArea = styled.div`
  display: flex;
  height: 22rem;
  overflow: auto;
  background-color: var(--color-background-dark);
  border: 1px solid var(--color-divider);
`

const Table = styled.table`
  width: 100%;
  align-self: flex-start;
  border-collapse: collapse;
  font-size: 0.9rem;

  th {
    position: sticky;
    top: 0;
    z-index: 1;
    padding: 0;
    background-color: var(--color-background-dark);
    text-align: left;
    font-weight: normal;
  }

  td {
    padding: 0.4rem 0.5rem;
    max-width: 14rem;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  th:first-of-type,
  td:first-of-type {
    width: 1.5rem;
    padding: 0.4rem 0 0.4rem 0.5rem;
  }

  tbody tr:hover {
    background-color: var(--color-highlight);
  }
`

const SortButton = styled.button`
  display: flex;
  align-items: center;
  width: 100%;
  height: 2.3rem;
  padding: 0 0.5rem;
  border: none;
  background: none;
  color: var(--color-text-secondary);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    color: var(--color-text);
  }

  svg {
    width: 1.2rem;
    height: 1.2rem;
    fill: currentColor;
  }
`

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
`

const Total = styled.div`
  margin-right: auto;
  font-size: 0.9rem;
  color: var(--color-text-secondary);
`

const columns: { key: CacheSortKey; name: LocalizationKey }[] = [
  { key: "name", name: "name" },
  { key: "font", name: "soundfont" },
  { key: "size", name: "file-size" },
  { key: "downloadedAt", name: "downloaded-at" },
]

const ToolButton = styled(Button)`
  border: 1px solid var(--color-divider);

  &:disabled {
    opacity: 0.4;
    pointer-events: none;
  }
`

const CacheContent: FC = () => {
  const { items, remove, showInFolder } = useInstrumentCache()
  const [sort, setSort] = useState<CacheSort>({
    key: "name",
    isDescending: false,
  })
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set())
  const localized = useLocalization()
  const language = useCurrentLanguage()

  if (items === null) {
    return (
      <TableArea>
        <Message>
          <CircularProgress />
        </Message>
      </TableArea>
    )
  }

  const sorted = sortCachedInstruments(items, sort)
  // What has been removed can still be in `checked`
  const selected = sorted
    .filter((i) => checked.has(i.sha256))
    .map((i) => i.sha256)

  const toggle = (sha256: string, isChecked: boolean) => {
    const newChecked = new Set(checked)
    if (isChecked) {
      newChecked.add(sha256)
    } else {
      newChecked.delete(sha256)
    }
    setChecked(newChecked)
  }

  return (
    <>
      <TableArea>
        {items.length === 0 ? (
          <Message>
            <Localized name="no-downloaded-instruments" />
          </Message>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>
                  <Checkbox
                    aria-label={localized["select-all"]}
                    checked={selected.length === items.length}
                    onCheckedChange={(state) =>
                      setChecked(
                        new Set(
                          state === true ? items.map((i) => i.sha256) : [],
                        ),
                      )
                    }
                  />
                </th>
                {columns.map(({ key, name }) => {
                  const isSorted = sort.key === key
                  const Icon = sort.isDescending ? MenuDownIcon : MenuUpIcon
                  return (
                    <th
                      key={key}
                      aria-sort={
                        !isSorted
                          ? "none"
                          : sort.isDescending
                            ? "descending"
                            : "ascending"
                      }
                    >
                      <SortButton
                        type="button"
                        onClick={() => setSort(nextCacheSort(sort, key))}
                      >
                        <Localized name={name} />
                        {isSorted && <Icon />}
                      </SortButton>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ sha256, name, font, size, downloadedAt }) => (
                <tr key={sha256}>
                  <td>
                    <Checkbox
                      aria-label={name}
                      checked={checked.has(sha256)}
                      onCheckedChange={(state) =>
                        toggle(sha256, state === true)
                      }
                    />
                  </td>
                  <td title={name}>{name}</td>
                  <td title={font}>{font}</td>
                  <td>{formatFileSize(size)}</td>
                  <td>
                    {new Date(downloadedAt).toLocaleString(language, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </TableArea>
      <Toolbar>
        <Total>
          {items.length} · {formatFileSize(sumBy(items, (i) => i.size))}
        </Total>
        {isRunningInElectron() && (
          <ToolButton type="button" onClick={() => showInFolder(selected[0])}>
            <Localized name="open-file-location" />
          </ToolButton>
        )}
        <ToolButton
          type="button"
          disabled={selected.length === 0}
          onClick={() => remove(selected)}
        >
          <Localized name="delete" />
          {selected.length > 0 && ` (${selected.length})`}
        </ToolButton>
        <ToolButton
          type="button"
          disabled={items.length === 0}
          onClick={() => remove(items.map((i) => i.sha256))}
        >
          <Localized name="clear-cache" />
        </ToolButton>
      </Toolbar>
    </>
  )
}

/** Shows which sf1 instruments are kept on this computer, to free space */
export const SF1CacheDialog: FC<{
  open: boolean
  onClose: () => void
}> = ({ open, onClose }) => (
  <Dialog
    open={open}
    onOpenChange={onClose}
    style={{ width: "44rem", maxWidth: "calc(100vw - 2rem)" }}
    aria-describedby={undefined}
  >
    <DialogTitle>
      <Localized name="downloaded-instruments" />
    </DialogTitle>
    <DialogContent>{open && <CacheContent />}</DialogContent>
    <DialogActions>
      <Button onClick={onClose}>
        <Localized name="close" />
      </Button>
    </DialogActions>
  </Dialog>
)
