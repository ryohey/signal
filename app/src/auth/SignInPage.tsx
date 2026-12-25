import styled from "@emotion/styled"
import type { SignInProvider } from "@signal-app/api"
import { type FC, useState } from "react"
import { Localized } from "../localize/useLocalization"
import { getCloud } from "../services/cloud"
import { SignInButtons } from "./SignInButtons"
import { SignInSuccessPage } from "./SignInSuccessPage"

const Title = styled.div`
  font-size: 1.25rem;
  color: var(--color-text);
  margin-bottom: 1.5rem;
`

const Content = styled.div`
  overflow-x: hidden;
  overflow-y: auto;
  margin-bottom: 1rem;
`

const Container = styled.div`
  padding: 2rem 3rem;
`

export const SignInPage: FC = () => {
  const [isSucceeded, setIsSucceeded] = useState(false)

  // The desktop app opens this page, and signs in with what it gets back
  const onClick = async (provider: SignInProvider) => {
    const credential = await getCloud().auth.requestCredential(provider)
    const redirectUrl = new URLSearchParams(window.location.search).get(
      "redirect_uri",
    )
    if (
      redirectUrl?.startsWith("jp.codingcafe.signal://") ||
      redirectUrl?.startsWith("jp.codingcafe.signal.dev://")
    ) {
      window.location.assign(
        `${redirectUrl}?credential=${JSON.stringify(credential)}`,
      )
      setIsSucceeded(true)
    }
  }

  if (isSucceeded) {
    return <SignInSuccessPage />
  }

  return (
    <Container>
      <Title>
        <Localized name="sign-in" />
      </Title>
      <Content>
        <SignInButtons onClick={onClick} />
      </Content>
    </Container>
  )
}
