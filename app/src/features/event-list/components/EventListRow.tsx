import styled from "@emotion/styled"

export const Row = styled.div`
  display: grid;
  grid-template-columns: 5em 1fr 5em 5em 5em;

  &[data-selected="true"] {
    background: var(--color-highlight);
  }
`

export const Cell = styled.div`
  padding: 0.5rem;

  &:focus-within {
    background: var(--color-highlight);
  }
`
