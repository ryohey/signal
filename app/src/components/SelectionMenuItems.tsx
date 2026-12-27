import {
  ContextMenuHotKey,
  MenuDivider,
  MenuHotKey,
  MenuItem,
} from "@signal-app/ui"
import { envString } from "../localize/envString"
import { Localized } from "../localize/useLocalization"

type SelectionActions = {
  disabled: boolean
  cut: () => void
  copy: () => void
  paste: () => void
  remove: () => void
  duplicate: () => void
}

export function SelectionEditItems({
  disabled,
  cut,
  copy,
  paste,
  duplicate,
  remove,
  selectAll,
}: SelectionActions & { selectAll: () => void }) {
  return (
    <>
      <MenuDivider />

      <MenuItem onClick={cut} disabled={disabled}>
        <Localized name="cut" />
        <MenuHotKey>{envString.cmdOrCtrl}+X</MenuHotKey>
      </MenuItem>

      <MenuItem onClick={copy} disabled={disabled}>
        <Localized name="copy" />
        <MenuHotKey>{envString.cmdOrCtrl}+C</MenuHotKey>
      </MenuItem>

      <MenuItem onClick={() => paste()}>
        <Localized name="paste" />
        <MenuHotKey>{envString.cmdOrCtrl}+V</MenuHotKey>
      </MenuItem>

      <MenuItem onClick={remove} disabled={disabled}>
        <Localized name="delete" />
        <MenuHotKey>Delete</MenuHotKey>
      </MenuItem>

      <MenuItem onClick={duplicate} disabled={disabled}>
        <Localized name="duplicate" />
        <MenuHotKey>{envString.cmdOrCtrl}+D</MenuHotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={selectAll}>
        <Localized name="select-all" />
        <MenuHotKey>{envString.cmdOrCtrl}+A</MenuHotKey>
      </MenuItem>
    </>
  )
}

export function SelectionContextItems({
  disabled,
  cut,
  copy,
  paste,
  duplicate,
  remove,
}: SelectionActions) {
  return (
    <>
      <MenuItem onClick={cut} disabled={disabled}>
        <Localized name="cut" />
        <ContextMenuHotKey>{envString.cmdOrCtrl}+X</ContextMenuHotKey>
      </MenuItem>
      <MenuItem onClick={copy} disabled={disabled}>
        <Localized name="copy" />
        <ContextMenuHotKey>{envString.cmdOrCtrl}+C</ContextMenuHotKey>
      </MenuItem>
      <MenuItem onClick={() => paste()}>
        <Localized name="paste" />
        <ContextMenuHotKey>{envString.cmdOrCtrl}+V</ContextMenuHotKey>
      </MenuItem>
      <MenuItem onClick={duplicate} disabled={disabled}>
        <Localized name="duplicate" />
        <ContextMenuHotKey>{envString.cmdOrCtrl}+D</ContextMenuHotKey>
      </MenuItem>
      <MenuItem onClick={remove} disabled={disabled}>
        <Localized name="delete" />
        <ContextMenuHotKey>Del</ContextMenuHotKey>
      </MenuItem>
    </>
  )
}
