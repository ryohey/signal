import type { SignInProvider } from "@signal-app/api"
import { useToast } from "dialog-hooks"
import type { FC } from "react"
import { useRootView } from "../../hooks/useRootView"
import { useLocalization } from "../../localize/useLocalization"
import { getCloud } from "../../services/cloud"
import { SignInDialogContent } from "./SignInDialogContent"

export const SignInDialog: FC = () => {
  const { openSignInDialog, setOpenSignInDialog } = useRootView()
  const toast = useToast()
  const localized = useLocalization()

  const onClose = () => setOpenSignInDialog(false)

  const onClickProvider = async (provider: SignInProvider) => {
    await getCloud().auth.signIn(provider)
    setOpenSignInDialog(false)
    toast.success(localized["success-sign-in"])
  }

  return (
    <SignInDialogContent
      open={openSignInDialog}
      onClose={onClose}
      onClickProvider={onClickProvider}
    />
  )
}
