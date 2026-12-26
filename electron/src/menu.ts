import { app, type MenuItemConstructorOptions } from "electron"

const isMac = process.platform === "darwin"

type ClickHandler = NonNullable<MenuItemConstructorOptions["click"]>

export interface MenuTemplateProps {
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
            { role: "about" },
            { type: "separator" },
            { label: "Settings", click: onClickSetting },
            { type: "separator" },
            { role: "services" },
            { type: "separator" },
            { role: "hide" },
            { role: "hideothers" },
            { role: "unhide" },
            { type: "separator" },
            { role: "quit" },
          ],
        },
      ]
    : []) as MenuItemConstructorOptions[]),
  // { role: 'fileMenu' }
  {
    label: "File",
    submenu: [
      { label: "New", accelerator: "CmdOrCtrl+N", click: onClickNew },
      { label: "Open", accelerator: "CmdOrCtrl+O", click: onClickOpen },
      { label: "Save", accelerator: "CmdOrCtrl+S", click: onClickSave },
      {
        label: "Save As",
        accelerator: "CmdOrCtrl+Shift+S",
        click: onClickSaveAs,
      },
      ...(isLoggedIn ? [{ label: "Rename", click: onClickRename }] : []),
      { type: "separator" },
      ...(isLoggedIn ? [{ label: "Import", click: onClickImport }] : []),
      {
        label: "Export",
        submenu: [
          { label: "WAV", click: onClickExportWav },
          { label: "MP3", click: onClickExportMp3 },
        ],
      },
      { type: "separator" },
      { label: "Settings", click: onClickSetting },
      { type: "separator" },
      isMac ? { role: "close" } : { role: "quit" },
    ] as MenuItemConstructorOptions[],
  },
  // { role: 'editMenu' }
  {
    label: "Edit",
    submenu: [
      { label: "Undo", accelerator: "CmdOrCtrl+Z", click: onClickUndo },
      { label: "Redo", accelerator: "CmdOrCtrl+Y", click: onClickRedo },
      { type: "separator" },
      { label: "Cut", accelerator: "CmdOrCtrl+X", click: onClickCut },
      { label: "Copy", accelerator: "CmdOrCtrl+C", click: onClickCopy },
      { label: "Paste", accelerator: "CmdOrCtrl+V", click: onClickPaste },
      {
        label: "Duplicate",
        accelerator: "CmdOrCtrl+D",
        click: onClickDuplicate,
      },
      { label: "Delete", accelerator: "Delete", click: onClickDelete },
      { type: "separator" },
      {
        label: "Select All",
        accelerator: "CmdOrCtrl+A",
        click: onClickSelectAll,
      },
      {
        label: "Select Next Note",
        accelerator: "CmdOrCtrl+Shift+Down",
        click: onClickSelectNextNote,
      },
      {
        label: "Select Previous Note",
        accelerator: "CmdOrCtrl+Shift+Up",
        click: onClickSelectPreviousNote,
      },
      { type: "separator" },
      { label: "Octave Up", click: onClickTransposeUpOctave },
      { label: "Octave Down", click: onClickTransposeDownOctave },
      { label: "Transpose", accelerator: "T", click: onClickTranspose },
      { type: "separator" },
      { label: "Quantize", accelerator: "Q", click: onClickQuantize },
      { label: "Humanize", click: onClickHumanize },
      { label: "Velocity", click: onClickVelocity },
    ],
  },
  // { role: 'viewMenu' }
  {
    label: "View",
    submenu: [
      // for development. It would drop the song.
      ...((app.isPackaged
        ? []
        : [
            { role: "reload" },
            { role: "forceReload" },
          ]) as MenuItemConstructorOptions[]),
      { role: "toggleDevTools" },
      { type: "separator" },
      { role: "resetZoom" },
      { role: "zoomIn" },
      { role: "zoomOut" },
      { type: "separator" },
      { role: "togglefullscreen" },
    ],
  },
  // { role: 'windowMenu' }
  {
    label: "Window",
    submenu: [
      { role: "minimize" },
      { role: "zoom" },
      ...((isMac
        ? [
            { type: "separator" },
            { role: "front" },
            { type: "separator" },
            { role: "window" },
          ]
        : [{ role: "close" }]) as MenuItemConstructorOptions[]),
    ],
  },
  {
    role: "help",
    submenu: [
      { label: "Help", click: onClickHelp },
      { label: "Support", click: onClickSupport },
    ],
  },
]
