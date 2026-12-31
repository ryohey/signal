import { app, type MenuItemConstructorOptions } from "electron"
import type { MenuLabels } from "./menuLabels"

const isMac = process.platform === "darwin"

export const defaultMenuTemplate = (labels: MenuLabels) =>
  [
    // { role: 'appMenu' }
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about", label: labels["about-app"] },
              { type: "separator" },
              { role: "services", label: labels.services },
              { type: "separator" },
              { role: "hide", label: labels["hide-app"] },
              { role: "hideOthers", label: labels["hide-others"] },
              { role: "unhide", label: labels["show-all"] },
              { type: "separator" },
              { role: "quit", label: labels["quit-app"] },
            ],
          },
        ]
      : []),
    // { role: 'fileMenu' }
    {
      label: labels.file,
      submenu: [
        isMac
          ? { role: "close", label: labels["close-window"] }
          : { role: "quit", label: labels.quit },
      ],
    },
    // { role: 'editMenu' }
    {
      label: labels.edit,
      submenu: [
        { role: "undo", label: labels.undo },
        { role: "redo", label: labels.redo },
        { type: "separator" },
        { role: "cut", label: labels.cut },
        { role: "copy", label: labels.copy },
        { role: "paste", label: labels.paste },
        ...(isMac
          ? [
              {
                role: "pasteAndMatchStyle",
                label: labels["paste-and-match-style"],
              },
              { role: "delete", label: labels.delete },
              { role: "selectAll", label: labels["select-all"] },
              { type: "separator" },
              {
                label: labels.speech,
                submenu: [
                  { role: "startSpeaking", label: labels["start-speaking"] },
                  { role: "stopSpeaking", label: labels["stop-speaking"] },
                ],
              },
            ]
          : [
              { role: "delete", label: labels.delete },
              { type: "separator" },
              { role: "selectAll", label: labels["select-all"] },
            ]),
      ],
    },
    // { role: 'viewMenu' }
    {
      label: labels.view,
      submenu: [
        { role: "reload", label: labels.reload },
        { role: "forceReload", label: labels["force-reload"] },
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
        ...(isMac
          ? [
              { type: "separator" },
              { role: "front", label: labels["bring-all-to-front"] },
              { type: "separator" },
              { role: "window", label: labels.window },
            ]
          : [{ role: "close", label: labels["close-window"] }]),
      ],
    },
    {
      role: "help",
      label: labels.help,
      submenu: [
        {
          label: labels["learn-more"],
          click: async () => {
            const { shell } = require("electron")
            await shell.openExternal("https://electronjs.org")
          },
        },
      ],
    },
  ] as MenuItemConstructorOptions[]
