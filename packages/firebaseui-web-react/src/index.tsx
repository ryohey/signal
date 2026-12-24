// Copy from https://github.com/firebase/firebaseui-web-react/pull/173#issuecomment-1151532176

import { onAuthStateChanged } from "firebase/auth"
import * as firebaseui from "firebaseui"
import { useEffect, useEffectEvent, useRef } from "react"

export interface Props {
  // The Firebase UI Web UI Config object.
  // See: https://github.com/firebase/firebaseui-web#configuration
  uiConfig: firebaseui.auth.Config
  // Callback that will be passed the FirebaseUi instance before it is
  // started. This allows access to certain configuration options such as
  // disableAutoSignIn().
  uiCallback?(ui: firebaseui.auth.AuthUI): void
  // The Firebase App auth instance to use.
  // biome-ignore lint/suspicious/noExplicitAny: ignore
  firebaseAuth: any // As firebaseui-web
  className?: string
  style?: React.CSSProperties
}

export const FirebaseAuthUI = ({
  uiConfig,
  firebaseAuth,
  uiCallback,
  className,
  style,
}: Props) => {
  const elementRef = useRef(null)

  const onWidgetCreated = useEffectEvent((widget: firebaseui.auth.AuthUI) => {
    uiCallback?.(widget)
  })

  useEffect(() => {
    // Get or Create a firebaseUI instance.
    const firebaseUiWidget =
      firebaseui.auth.AuthUI.getInstance() ||
      new firebaseui.auth.AuthUI(firebaseAuth)

    if (uiConfig.signInFlow === "popup") {
      firebaseUiWidget.reset()
    }

    // Render the firebaseUi Widget.
    const start = () => {
      // @ts-expect-error
      firebaseUiWidget.start(elementRef.current, uiConfig)
    }

    // We track the auth state to restart firebaseUi if the user signs out.
    let userSignedIn = false
    const unregisterAuthObserver = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user && userSignedIn) {
        firebaseUiWidget.reset()
        start()
      }
      userSignedIn = !!user
    })

    onWidgetCreated(firebaseUiWidget)
    start()

    return () => {
      unregisterAuthObserver()
      firebaseUiWidget.reset()
    }
  }, [firebaseAuth, uiConfig])

  return <div ref={elementRef} className={className} style={style} />
}
