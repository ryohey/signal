import { css } from "@emotion/react"
import {
  Alert,
  Checkbox,
  CircularProgress,
  DialogContent,
  DialogSectionTitle,
  Label,
  RadioButton,
} from "@signal-app/ui"
import BluetoothIcon from "mdi-react/BluetoothIcon"
import type { FC } from "react"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import { useBLEMIDIDevice } from "../hooks/useBLEMIDIDevice"
import { type Device, useMIDIDevice } from "../hooks/useMIDIDevice"

interface ListItem {
  device: Device
  onCheck: (isChecked: boolean) => void
}

const DeviceRow: FC<ListItem> = ({ device, onCheck }) => {
  return (
    <Label
      style={{
        display: "flex",
        alignItems: "center",
        marginBottom: "1rem",
      }}
    >
      <Checkbox
        checked={device.isEnabled}
        onCheckedChange={(state) => onCheck(state === true)}
        style={{ marginRight: "0.5rem" }}
        label={
          <span>
            {device.isConnected ? device.name : `${device.name} (disconnected)`}
          </span>
        }
      />
    </Label>
  )
}

const sectionTitleStyle = {
  fontWeight: "bold",
  margin: "2rem 0 0.75rem 0",
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
} as const

const iconButtonStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 999px;
  border: none;
  background: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  padding: 0;

  &:hover {
    background: var(--color-highlight);
    color: var(--color-text);
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

export const MIDIDeviceView: FC = () => {
  const localized = useLocalization()
  const {
    inputDevices: midiInputDevices,
    outputDevices,
    isLoading: midiIsLoading,
    requestError: midiRequestError,
    midiInputRouting,
    setInputEnable: setMidiInputEnable,
    setOutputEnable,
    setMidiInputRouting,
  } = useMIDIDevice()

  const {
    inputDevices: btInputDevices,
    isBluetoothSupported,
    isLoading: btIsLoading,
    requestError: btRequestError,
    requestBluetoothMIDIDevice,
    setInputEnable: setBTInputEnable,
  } = useBLEMIDIDevice()

  const isLoading = midiIsLoading || btIsLoading
  const requestError = midiRequestError || btRequestError

  const inputDevices: Device[] = [...midiInputDevices, ...btInputDevices]

  const setInputEnable = (deviceId: string, isEnabled: boolean) => {
    if (btInputDevices.some((d) => d.id === deviceId)) {
      setBTInputEnable(deviceId, isEnabled)
    } else {
      setMidiInputEnable(deviceId, isEnabled)
    }
  }

  return (
    <>
      <DialogSectionTitle>
        <Localized name="midi-settings" />
      </DialogSectionTitle>
      <DialogContent>
        {isLoading && <CircularProgress />}
        {requestError && (
          <Alert severity="warning">{requestError.message}</Alert>
        )}
        {!isLoading && (
          <>
            <div style={sectionTitleStyle}>
              <Localized name="inputs" />
              {isBluetoothSupported && (
                <button
                  type="button"
                  css={iconButtonStyle}
                  onClick={requestBluetoothMIDIDevice}
                  title={localized["connect-bluetooth-midi"]}
                >
                  <BluetoothIcon />
                </button>
              )}
            </div>
            <div>
              {inputDevices.length === 0 && (
                <div style={{ color: "var(--color-text-secondary)" }}>
                  <Localized name="no-inputs" />
                </div>
              )}
              {inputDevices.map((device) => (
                <DeviceRow
                  key={device.id}
                  device={device}
                  onCheck={async (checked) => {
                    setInputEnable(device.id, checked)
                  }}
                />
              ))}
            </div>
            <div style={sectionTitleStyle}>
              <Localized name="midi-routing" />
            </div>
            <RadioButton
              label={<Localized name="midi-routing-selected-track" />}
              description={
                <Localized name="midi-routing-selected-track-description" />
              }
              isSelected={midiInputRouting === "selectedTrack"}
              onClick={() => setMidiInputRouting("selectedTrack")}
            />
            <RadioButton
              label={<Localized name="midi-routing-channel" />}
              description={
                <Localized name="midi-routing-channel-description" />
              }
              isSelected={midiInputRouting === "channelRouting"}
              onClick={() => setMidiInputRouting("channelRouting")}
            />
            <div
              style={{
                height: 1,
                background: "var(--color-divider)",
                margin: "1rem 0",
              }}
            />
            <div style={sectionTitleStyle}>
              <Localized name="outputs" />
            </div>
            <div>
              {outputDevices.map((device) => (
                <DeviceRow
                  key={device.id}
                  device={device}
                  onCheck={(checked) => setOutputEnable(device.id, checked)}
                />
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </>
  )
}
