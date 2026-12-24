import styled from "@emotion/styled"
import type { User } from "@signal-app/api"
import { useToast } from "dialog-hooks"
import { observer } from "mobx-react-lite"
import { type FC, useState } from "react"
import { Alert } from "../components/Alert.js"
import { PrimaryButton } from "../components/Button.js"
import { CircularProgress } from "../components/CircularProgress.js"
import { TextArea } from "../components/TextArea.js"
import { TextField } from "../components/TextField.js"
import { useStores } from "../hooks/useStores.js"
import { PageLayout, PageTitle } from "../layouts/PageLayout.js"
import { Localized } from "../localize/useLocalization.js"

const Form = styled.div`
  display: flex;
  flex-direction: column;
`

const Label = styled.label`
  font-size: 1rem;
  margin-bottom: 0.5rem;
  margin-top: 1rem;
`

const Action = styled.div`
  margin-top: 1rem;
`

const ProfileForm: FC<{ user: User }> = ({ user }) => {
  const { userRepository } = useStores()
  const [name, setName] = useState(user.name)
  const [bio, setBio] = useState(user.bio)
  const toast = useToast()

  const onClickSave = async () => {
    try {
      await userRepository.update({
        name,
        bio,
      })
      toast.success("Successfully updated profile")
    } catch (e) {
      toast.error(`Failed to update profile: ${(e as Error)?.message}`)
    }
  }

  return (
    <Form>
      <Label>
        <Localized name="display-name" />
      </Label>
      <TextField
        type="text"
        value={name}
        onChange={(e) => {
          setName(e.target.value)
        }}
      />

      <Label>
        <Localized name="bio" />
      </Label>
      <TextArea
        value={bio}
        onChange={(e) => {
          setBio(e.target.value)
        }}
      />
      <Action>
        <PrimaryButton onClick={onClickSave}>
          <Localized name="save" />
        </PrimaryButton>
      </Action>
    </Form>
  )
}

export const EditProfilePage: FC = observer(() => {
  const {
    authStore: { authUser, user },
  } = useStores()

  if (!authUser) {
    return (
      <PageLayout>
        <PageTitle>
          <Localized name="edit-profile" />
        </PageTitle>
        <Alert severity="warning">
          <Localized name="signin-to-edit-profile" />
        </Alert>
      </PageLayout>
    )
  }

  // AuthStore creates the profile of a new account
  if (user === null) {
    return (
      <PageLayout>
        <PageTitle>
          <Localized name="edit-profile" />
        </PageTitle>
        <CircularProgress />
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageTitle>
        <Localized name="edit-profile" />
      </PageTitle>
      <ProfileForm key={user.id} user={user} />
    </PageLayout>
  )
})
