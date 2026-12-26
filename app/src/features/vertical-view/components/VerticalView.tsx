import styled from "@emotion/styled"
import type { FC } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { VerticalCanvas } from "./VerticalCanvas"
import { VerticalViewToolbar } from "./VerticalViewToolbar"

const Container = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  overflow: hidden;
  outline: none;
`

export const VerticalView: FC = () => {
  const ref = useAutoFocus<HTMLDivElement>()

  return (
    <Container tabIndex={0} ref={ref}>
      <VerticalViewToolbar />
      <VerticalCanvas />
    </Container>
  )
}
