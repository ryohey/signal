import { Alert, Button } from "@signal-app/ui"
import { type FC, useEffect, useState } from "react"
import { type ConnectedApp, disconnectApp, listApps } from "../../auth/apps"
import { Localized } from "../../localize/useLocalization"

/** The AI apps that may work with the songs of the person */
export const ConnectedApps: FC = () => {
  const [apps, setApps] = useState<ConnectedApp[]>([])
  const [isFailed, setIsFailed] = useState(false)

  const load = async () => {
    try {
      setApps(await listApps())
      setIsFailed(false)
    } catch (e) {
      console.error(e)
      setIsFailed(true)
    }
  }

  const onClickDisconnect = async (id: string) => {
    try {
      await disconnectApp(id)
      await load()
    } catch (e) {
      console.error(e)
      setIsFailed(true)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (isFailed) {
    return (
      <Alert severity="warning">
        <Localized name="connected-apps-failed" />
      </Alert>
    )
  }
  if (apps.length === 0) {
    return null
  }
  return (
    <section>
      <h3 style={{ margin: "0 0 0.5rem", fontSize: "0.9rem" }}>
        <Localized name="connected-apps" />
      </h3>
      <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
        {apps.map(({ id, name, host }) => (
          <li
            key={id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <span>
              {name} ({host})
            </span>
            <Button onClick={() => onClickDisconnect(id)}>
              <Localized name="disconnect" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
