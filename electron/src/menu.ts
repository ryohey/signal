import { app, type MenuItemConstructorOptions } from "electron"
import type { MenuLabels } from "./menuLabels"

const isMac = process.platform === "darwin"

type ClickHandler = NonNullable<MenuItemConstructorOptions["click"]>

export interface MenuTemplateProps {
  labels: MenuLabels
  isLoggedIn: boolean
  onClickNew: () => void
  onClickOpen: () => void
  onClickSave: () => void
  onClickSaveAs: () => void
  onClickRename: () => void
  onClickImport: () => void
  onClickExportWav: () => void
  onClickExportMp3: () => void
  onClickUndo: ClickHandler
  onClickRedo: ClickHandler
  onClickCut: ClickHandler
  onClickCopy: ClickHandler
  onClickPaste: ClickHandler
  onClickDuplicate: ClickHandler
  onClickDelete: ClickHandler
  onClickSelectAll: ClickHandler
  onClickSelectNextNote: ClickHandler
  onClickSelectPreviousNote: ClickHandler
  onClickTransposeUpOctave: () => void
  onClickTransposeDownOctave: () => void
  onClickTranspose: ClickHandler
  onClickQuantize: ClickHandler
  onClickHumanize: () => void
  onClickVelocity: () => void
  onClickSetting: () => void
  onClickHelp: () => void
  onClickSupport: () => void
}

export const menuTemplate = ({
  labels,
  isLoggedIn,
  onClickNew,
  onClickOpen,
  onClickSave,
  onClickSaveAs,
  onClickRename,
  onClickImport,
  onClickExportWav,
  onClickExportMp3,
  onClickUndo,
  onClickRedo,
  onClickCut,
  onClickCopy,
  onClickPaste,
  onClickDuplicate,
  onClickDelete,
  onClickSelectAll,
  onClickSelectNextNote,
  onClickSelectPreviousNote,
  onClickTransposeUpOctave,
  onClickTransposeDownOctave,
  onClickTranspose,
  onClickQuantize,
  onClickHumanize,
  onClickVelocity,
  onClickSetting,
  onClickHelp,
  onClickSupport,
}: MenuTemplateProps): MenuItemConstructorOptions[] => [
  // { role: 'appMenu' }
  ...((isMac
    ? [
        {
          label: app.name,
          submenu: [
            { role: "about", label: labels["about-app"] },
            { type: "separator" },
            { label: labels.settings, click: onClickSetting },
            { type: "separator" },
            { role: "services", label: labels.services },
            { type: "separator" },
            { role: "hide", label: labels["hide-app"] },
            { role: "hideothers", label: labels["hide-others"] },
            { role: "unhide", label: labels["show-all"] },
            { type: "separator" },
            { role: "quit", label: labels["quit-app"] },
          ],
        },
      ]
    : []) as MenuItemConstructorOptions[]),
  // { role: 'fileMenu' }
  {
    label: labels.file,
    submenu: [
      {
        label: labels["new-song"],
        accelerator: "CmdOrCtrl+N",
        click: onClickNew,
      },
      {
        label: labels["open-song"],
        accelerator: "CmdOrCtrl+O",
        click: onClickOpen,
      },
      {
        label: labels["save-song"],
        accelerator: "CmdOrCtrl+S",
        click: onClickSave,
      },
      {
        label: labels["save-as"],
        accelerator: "CmdOrCtrl+Shift+S",
        click: onClickSaveAs,
      },
      ...(isLoggedIn ? [{ label: labels.rename, click: onClickRename }] : []),
      { type: "separator" },
      ...(isLoggedIn ? [{ label: labels.import, click: onClickImport }] : []),
      {
        label: labels.export,
        submenu: [
          { label: "WAV", click: onClickExportWav },
          { label: "MP3", click: onClickExportMp3 },
        ],
      },
      { type: "separator" },
      { label: labels.settings, click: onClickSetting },
      { type: "separator" },
      isMac
        ? { role: "close", label: labels["close-window"] }
        : { role: "quit", label: labels.quit },
    ] as MenuItemConstructorOptions[],
  },
  // { role: 'editMenu' }
  {
    label: labels.edit,
    submenu: [
      { label: labels.undo, accelerator: "CmdOrCtrl+Z", click: onClickUndo },
      { label: labels.redo, accelerator: "CmdOrCtrl+Y", click: onClickRedo },
      { type: "separator" },
      { label: labels.cut, accelerator: "CmdOrCtrl+X", click: onClickCut },
      { label: labels.copy, accelerator: "CmdOrCtrl+C", click: onClickCopy },
      { label: labels.paste, accelerator: "CmdOrCtrl+V", click: onClickPaste },
      {
        label: labels.duplicate,
        accelerator: "CmdOrCtrl+D",
        click: onClickDuplicate,
      },
      { label: labels.delete, accelerator: "Delete", click: onClickDelete },
      { type: "separator" },
      {
        label: labels["select-all"],
        accelerator: "CmdOrCtrl+A",
        click: onClickSelectAll,
      },
      {
        label: labels["select-next-note"],
        accelerator: "CmdOrCtrl+Shift+Down",
        click: onClickSelectNextNote,
      },
      {
        label: labels["select-previous-note"],
        accelerator: "CmdOrCtrl+Shift+Up",
        click: onClickSelectPreviousNote,
      },
      { type: "separator" },
      { label: labels["octave-up"], click: onClickTransposeUpOctave },
      { label: labels["octave-down"], click: onClickTransposeDownOctave },
      { label: labels.transpose, accelerator: "T", click: onClickTranspose },
      { type: "separator" },
      { label: labels.quantize, accelerator: "Q", click: onClickQuantize },
      { label: labels.humanize, click: onClickHumanize },
      { label: labels.velocity, click: onClickVelocity },
    ],
  },
  // { role: 'viewMenu' }
  {
    label: labels.view,
    submenu: [
      // for development. It would drop the song.
      ...((app.isPackaged
        ? []
        : [
            { role: "reload", label: labels.reload },
            { role: "forceReload", label: labels["force-reload"] },
          ]) as MenuItemConstructorOptions[]),
      { role: "toggleDevTools", label: labels["toggle-dev-tools"] },
      { type: "separator" },
      { role: "resetZoom", label: labels["actual-size"] },
      { role: "zoomIn", label: labels["zoom-in"] },
      { role: "zoomOut", label: labels["zoom-out"] },
      { type: "separator" },
      { role: "togglefullscreen", label: labels["toggle-full-screen"] },
    ],
  },
  // { role: 'windowMenu' }
  {
    label: labels.window,
    submenu: [
      { role: "minimize", label: labels.minimize },
      { role: "zoom", label: labels.zoom },
      ...((isMac
        ? [
            { type: "separator" },
            { role: "front", label: labels["bring-all-to-front"] },
            { type: "separator" },
            { role: "window", label: labels.window },
          ]
        : [
            { role: "close", label: labels["close-window"] },
          ]) as MenuItemConstructorOptions[]),
    ],
  },
  {
    role: "help",
    label: labels.help,
    submenu: [
      { label: labels.help, click: onClickHelp },
      { label: labels.support, click: onClickSupport },
    ],
  },
]
