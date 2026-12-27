import { css } from "@emotion/react"
import type { Account } from "@signal-app/api"
import { Alert, Button, CircularProgress, PrimaryButton } from "@signal-app/ui"
import { type FC, type ReactNode, useEffect, useState } from "react"
import { Localized } from "../localize/useLocalization"
import { getCloud } from "../services/cloud"
import { type AccessRequest, allowAccess, describeAccessRequest } from "./apps"
import { ReviewSignIn } from "./ReviewSignIn"
import { SignInButtons } from "./SignInButtons"

const pageStyle = css`
  max-width: 26rem;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  color: var(--color-text);
  line-height: 1.6;

  h1 {
    margin: 0 0 1rem;
    font-size: 1.25rem;
  }

  ul {
    margin: 0 0 1.5rem;
    padding-left: 1.25rem;
  }
`

const actionsStyle = css`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin: 1.5rem 0;
`

const Page: FC<{ children: ReactNode }> = ({ children }) => (
  <main css={pageStyle}>{children}</main>
)

/**
 * Where ChatGPT, Claude and others send people who connect their account. The
 * app gets access to the songs only after a click on "Allow".
 */
export const ConnectPage: FC = () => {
  const { search } = window.location
  const [request, setRequest] = useState<AccessRequest | null | undefined>()
  const [account, setAccount] = useState<Account | null | undefined>()
  const [isAllowing, setIsAllowing] = useState(false)
  const [isFailed, setIsFailed] = useState(false)

  useEffect(() => {
    describeAccessRequest(search).then(setRequest, (e) => {
      console.error(e)
      setIsFailed(true)
    })
    return getCloud().auth.onAccountChanged(setAccount)
  }, [search])

  const onClickAllow = async () => {
    setIsAllowing(true)
    setIsFailed(false)
    try {
      window.location.assign(await allowAccess(search))
    } catch (e) {
      console.error(e)
      setIsAllowing(false)
      setIsFailed(true)
    }
  }

  if (request === null) {
    return (
      <Page>
        <Alert severity="warning" role="alert">
          <Localized name="connect-unknown-app" />
        </Alert>
      </Page>
    )
  }
  const failure = isFailed && (
    <Alert severity="warning" role="alert">
      <Localized name="connect-failed" />
    </Alert>
  )
  if (request === undefined || account === undefined) {
    return <Page>{failure || <CircularProgress />}</Page>
  }

  const { name, host, isLocal, redirectHost, cancelUrl, hasReviewSignIn } =
    request
  return (
    <Page>
      <h1>
        <Localized name="connect-title" />
      </h1>
      <p>
        <strong>
          {name} ({host})
        </strong>{" "}
        <Localized name="connect-asks" />
      </p>
      <ul>
        <li>
          <Localized name="connect-read" />
        </li>
        <li>
          <Localized name="connect-create" />
        </li>
        <li>
          <Localized name="connect-change" />
        </li>
      </ul>
      {isLocal && (
        <Alert severity="warning">
          <div>
            <Localized name="connect-local-app" /> ({redirectHost})
          </div>
        </Alert>
      )}
      {account === null ? (
        <>
          <p>
            <Localized name="connect-sign-in" />
          </p>
          <SignInButtons
            onClick={async (provider) => {
              await getCloud().auth.signIn(provider)
            }}
          />
          <div css={actionsStyle}>
            <Button onClick={() => window.location.assign(cancelUrl)}>
              <Localized name="cancel" />
            </Button>
          </div>
          {hasReviewSignIn && <ReviewSignIn />}
        </>
      ) : (
        <>
          <p>
            <Localized name="connect-account" />{" "}
            <strong>{account.name ?? account.id}</strong>{" "}
            <Button onClick={() => getCloud().auth.signOut()}>
              <Localized name="connect-other-account" />
            </Button>
          </p>
          <p>
            <Localized name="connect-can-end" />
          </p>
          {failure}
          <div css={actionsStyle}>
            <Button onClick={() => window.location.assign(cancelUrl)}>
              <Localized name="cancel" />
            </Button>
            <PrimaryButton onClick={onClickAllow} disabled={isAllowing}>
              <Localized name="allow" />
            </PrimaryButton>
          </div>
        </>
      )}
    </Page>
  )
}
