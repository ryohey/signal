import { useToast } from "dialog-hooks"
import type { FC } from "react"
import { useRootView } from "../../hooks/useRootView"
import { useLocalization } from "../../localize/useLocalization"
import { SignInDialogContent } from "./SignInDialogContent"

export const SignInDialog: FC = () => {
  "use memo"
  const { openSignInDialog, setOpenSignInDialog } = useRootView()
  const toast = useToast()
  const localized = useLocalization()

  const onClose = () => setOpenSignInDialog(false)

  const signInSuccessWithAuthResult = async () => {
    setOpenSignInDialog(false)
    toast.success(localized["success-sign-in"])
  }

  const signInFailure = (error: firebaseui.auth.AuthUIError) => {
    console.warn(error)
  }

  return (
    <SignInDialogContent
      open={openSignInDialog}
      onClose={onClose}
      onSuccess={signInSuccessWithAuthResult}
      onFailure={signInFailure}
    />
  )
}
