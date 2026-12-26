import styled from "@emotion/styled"
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useEffect,
  useRef,
} from "react"

export interface SelectBoxProps<T> {
  items: { label: ReactNode; value: T }[]
  // Nothing is selected if it is undefined, or not in the list
  selectedValue: T | undefined
  onChange: (value: T) => void
}

const Select = styled.div`
  overflow: auto;
  background-color: var(--color-background-dark);
  border: 1px solid var(--color-divider);
  max-height: 22rem;
  flex-grow: 1;
  display: flex;
  flex-direction: column;

  &:focus {
    outline: var(--color-theme) 1px solid;
  }
`

const _Option = styled.div`
  padding: 0.5em 1em;
  flex-shrink: 0;
  font-size: 0.9rem;
  height: 2rem;
  box-sizing: border-box;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  user-select: none;

  &.checked {
    background: var(--color-theme);
  }
`

const Option: FC<
  PropsWithChildren<{ checked: boolean; onClick: () => void }>
> = ({ checked, onClick, children }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (checked) {
      ref.current?.scrollIntoView?.({ block: "nearest" })
    }
  }, [checked])

  return (
    <_Option ref={ref} className={checked ? "checked" : ""} onClick={onClick}>
      {children}
    </_Option>
  )
}

export const SelectBox = <T,>({
  items,
  selectedValue,
  onChange,
}: SelectBoxProps<T>) => {
  const onKeyDown: React.KeyboardEventHandler<HTMLElement> = (e) => {
    const currentIndex = items.findIndex((item) => item.value === selectedValue)

    switch (e.key) {
      case "ArrowUp":
        if (currentIndex > 0) {
          onChange(items[currentIndex - 1].value)
        }
        e.preventDefault()
        e.stopPropagation()
        break
      case "ArrowDown":
        if (currentIndex < items.length - 1) {
          onChange(items[currentIndex + 1].value)
        }
        e.preventDefault()
        e.stopPropagation()
        break
    }
  }

  return (
    <Select data-testid="select-box" onKeyDown={onKeyDown} tabIndex={0}>
      {items.map((item) => (
        <Option
          key={String(item.value)}
          checked={item.value === selectedValue}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </Option>
      ))}
    </Select>
  )
}
