import styled from "@emotion/styled"
import {
  getSoundFontUrl,
  type InstrumentReference,
  type SF1SoundFont,
  type SF1SoundFontOrder,
  searchSoundFonts,
  sortSoundFonts,
} from "@signal-app/sf1"
import { Button, CircularProgress, Label } from "@signal-app/ui"
import OpenInNewIcon from "mdi-react/OpenInNewIcon"
import { type FC, type ReactNode, useState } from "react"
import { SelectBox } from "../../../components/ui/SelectBox"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import type { LoadState } from "../hooks/useLoad"
import { useSF1Instruments, useSF1SoundFonts } from "../hooks/useSF1Registry"
import { Message, NoResults, SearchField } from "./parts"
import { SF1InstrumentList } from "./SF1InstrumentList"

const Columns = styled.div`
  display: flex;
  gap: 0.75rem;
  height: 24rem;
`

const Column = styled.div`
  display: flex;
  flex-direction: column;
  width: 15.375rem;
  min-width: 0;
  gap: 0.5rem;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 1.5rem;
  flex-shrink: 0;
`

const OrderSelect = styled.select`
  background: transparent;
  color: var(--color-text-secondary);
  border: none;
  font-family: inherit;
  font-size: 0.8rem;
  cursor: pointer;

  option {
    color: var(--color-text);
    background: var(--color-background);
  }
`

const Details = styled.div`
  flex-shrink: 0;
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--color-text-secondary);
`

const Description = styled.div`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  overflow-wrap: anywhere;
`

const FontLink = styled.a`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: inherit;
  overflow: hidden;

  span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  svg {
    flex-shrink: 0;
    fill: currentColor;
  }
`

const orders = [
  ["popular", "sort-popular"],
  ["newest", "sort-newest"],
  ["name", "sort-name"],
] as const satisfies [SF1SoundFontOrder, string][]

/** Shows how loading goes until there is something to show */
const Loaded = <T,>({
  state,
  children,
}: {
  state: LoadState<T>
  children: (data: T) => ReactNode
}) => {
  switch (state.status) {
    case "loading":
      return (
        <Message>
          <CircularProgress />
        </Message>
      )
    case "failed":
      return (
        <Message role="alert">
          <Localized name="sf1-connection-failed" />
          <Button onClick={state.retry}>
            <Localized name="retry" />
          </Button>
        </Message>
      )
    case "loaded":
      return children(state.data)
  }
}

const SoundFontDetails: FC<{ soundFont: SF1SoundFont }> = ({
  soundFont: { id, author, license, description },
}) => (
  <Details>
    <Description title={description}>{description}</Description>
    <FontLink href={getSoundFontUrl(id)} target="_blank" rel="noreferrer">
      <span>{[author, license].filter(Boolean).join(" · ")}</span>
      <OpenInNewIcon size="0.9rem" />
    </FontLink>
  </Details>
)

export interface SF1BrowserProps {
  selectedReference: InstrumentReference | undefined
  isRhythmTrack: boolean
  // With the General MIDI program for players that do not have the instrument,
  // or undefined if none is known to be similar
  onSelect: (
    reference: InstrumentReference,
    fallbackProgram: number | undefined,
  ) => void
}

/** Finds an instrument in the sf1 registry */
export const SF1Browser: FC<SF1BrowserProps> = ({
  selectedReference,
  isRhythmTrack,
  onSelect,
}) => {
  const localized = useLocalization()
  const soundFonts = useSF1SoundFonts()
  const [query, setQuery] = useState("")
  const [chosenOrder, setOrder] = useState<SF1SoundFontOrder>("popular")
  const [selectedId, setSelectedId] = useState(
    selectedReference?.registry?.font,
  )

  // The numbers can be missing when the rest of the registry is there
  const hasPopularity =
    soundFonts.status !== "loaded" ||
    soundFonts.data.some((f) => f.requests !== null)
  const order =
    chosenOrder === "popular" && !hasPopularity ? "newest" : chosenOrder

  const allFonts =
    soundFonts.status === "loaded" ? sortSoundFonts(soundFonts.data, order) : []
  const visibleFonts = searchSoundFonts(allFonts, query)
  // Until one is picked, the first one of the list shows its instruments
  const soundFont =
    allFonts.find((f) => f.id === selectedId) ?? visibleFonts.at(0)
  const instruments = useSF1Instruments(soundFont)

  return (
    <Columns>
      <Column>
        <Header>
          <Label>
            <Localized name="soundfont" />
          </Label>
          <OrderSelect
            aria-label={localized["sort-order"]}
            value={order}
            onChange={(e) =>
              setOrder(e.currentTarget.value as SF1SoundFontOrder)
            }
          >
            {orders.map(([value, name]) => (
              <option
                key={value}
                value={value}
                disabled={value === "popular" && !hasPopularity}
              >
                {localized[name]}
              </option>
            ))}
          </OrderSelect>
        </Header>
        <SearchField
          name="search-soundfonts"
          value={query}
          onChange={setQuery}
        />
        <Loaded state={soundFonts}>
          {() =>
            visibleFonts.length === 0 ? (
              <NoResults />
            ) : (
              <SelectBox
                items={visibleFonts.map((f) => ({
                  value: f.id,
                  label: f.name,
                }))}
                selectedValue={soundFont?.id}
                onChange={setSelectedId}
              />
            )
          }
        </Loaded>
      </Column>
      <Column>
        <Header>
          <Label>
            <Localized name="instruments" />
          </Label>
        </Header>
        {soundFont && (
          <>
            <SoundFontDetails soundFont={soundFont} />
            <Loaded state={instruments}>
              {(data) => (
                <SF1InstrumentList
                  // The search field starts empty for each SoundFont
                  key={soundFont.id}
                  soundFont={soundFont}
                  instruments={data}
                  selectedReference={selectedReference}
                  isRhythmTrack={isRhythmTrack}
                  onSelect={onSelect}
                />
              )}
            </Loaded>
          </>
        )}
      </Column>
    </Columns>
  )
}
