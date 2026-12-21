import styled from "@emotion/styled"
import type { User } from "@signal-app/api"
import { observer } from "mobx-react-lite"
import { type FC, useState } from "react"
import { Helmet } from "react-helmet-async"
import { Alert } from "../components/Alert.js"
import { CircularProgress } from "../components/CircularProgress.js"
import { UserSongList } from "../components/UserSongList.js"
import { useAsyncEffect } from "../hooks/useAsyncEffect.js"
import { useStores } from "../hooks/useStores.js"
import { PageLayout, PageTitle } from "../layouts/PageLayout.js"
import { Localized } from "../localize/useLocalization.js"

const Bio = styled.p`
  margin-top: 1rem;
`

const SectionTitle = styled.h2`
  margin-top: 2rem;
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
`

export interface UserPageProps {
  userId: string
}

export const UserPage: FC<UserPageProps> = observer(({ userId }) => {
  const { userRepository } = useStores()

  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useAsyncEffect(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const user = await userRepository.get(userId)
      setUser(user)
    } catch (e) {
      setError(e as Error)
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  if (isLoading) {
    return (
      <PageLayout>
        <PageTitle>User</PageTitle>
        <CircularProgress /> Loading...
      </PageLayout>
    )
  }

  if (error !== null) {
    return (
      <PageLayout>
        <PageTitle>User</PageTitle>
        <Alert severity="warning">
          Failed to load user profile: {error.message}
        </Alert>
      </PageLayout>
    )
  }

  if (user === null) {
    return (
      <PageLayout>
        <PageTitle>User</PageTitle>
        <Alert severity="warning">
          <Localized name="user-not-found" />
        </Alert>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <Helmet>
        <title>{`${user.name} - signal`}</title>
      </Helmet>
      <PageTitle>{user.name}</PageTitle>
      <Bio>{user.bio}</Bio>
      <SectionTitle>
        <Localized name="tracks" />
      </SectionTitle>
      <UserSongList userId={userId} />
    </PageLayout>
  )
})
