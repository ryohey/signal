import { execFileSync } from "node:child_process"

// Presses keys the way a person does, through the operating system. Keys that
// Playwright sends go straight to the page and never reach the menu bar.

const parse = (keys: string) => {
  const parts = keys.split("+")
  return { key: parts[parts.length - 1], modifiers: parts.slice(0, -1) }
}

const MAC_KEY_CODES: Record<string, number> = {
  Delete: 117,
  Backspace: 51,
  Escape: 53,
  Enter: 36,
  ArrowUp: 126,
  ArrowDown: 125,
}
const MAC_MODIFIERS: Record<string, string> = {
  Mod: "command down",
  Shift: "shift down",
  Alt: "option down",
}

// virtual key, scan code, and 1 for the keys next to the number pad
const WINDOWS_KEYS: Record<string, [number, number, number]> = {
  Delete: [0x2e, 0x53, 1],
  Backspace: [0x08, 0x0e, 0],
  Escape: [0x1b, 0x01, 0],
  Enter: [0x0d, 0x1c, 0],
  ArrowUp: [0x26, 0x48, 1],
  ArrowDown: [0x28, 0x50, 1],
}
const WINDOWS_MODIFIERS: Record<string, number> = {
  Mod: 0x11,
  Shift: 0x10,
  Alt: 0x12,
}
// The app looks at the position of a key, so the scan code has to be there.
// SendKeys leaves it out.
const windowsScript = (pid: number, key: string, modifiers: string[]) => {
  const [code, scan, extended] = WINDOWS_KEYS[key] ?? [
    key.toUpperCase().charCodeAt(0),
    -1,
    0,
  ]
  const scanOf = (vk: number) => `[byte][K]::MapVirtualKey(${vk}, 0)`
  const keyScan = scan < 0 ? scanOf(code) : `${scan}`
  const held = modifiers.map((m) => WINDOWS_MODIFIERS[m])
  return [
    `Add-Type 'using System; using System.Runtime.InteropServices; public class K { ${[
      "void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra)",
      "uint MapVirtualKey(uint code, uint type)",
      "IntPtr GetForegroundWindow()",
      "uint GetWindowThreadProcessId(IntPtr window, out uint pid)",
    ]
      .map((f) => `[DllImport("user32.dll")] public static extern ${f};`)
      .join(
        " ",
      )} public static uint Front() { uint pid; GetWindowThreadProcessId(GetForegroundWindow(), out pid); return pid; } }'`,
    // Keys for another window could do anything there. In the console of the
    // CI runner, they stop the whole job.
    "$shell = New-Object -ComObject WScript.Shell",
    `foreach ($i in 1..20) { if ([K]::Front() -eq ${pid}) { break }; [void]$shell.AppActivate(${pid}); Start-Sleep -Milliseconds 200 }`,
    `if ([K]::Front() -ne ${pid}) { throw "signal is not in front, but $((Get-Process -Id ([K]::Front())).Name)" }`,
    ...held.map(
      (vk) => `[K]::keybd_event(${vk}, ${scanOf(vk)}, 0, [UIntPtr]::Zero)`,
    ),
    `[K]::keybd_event(${code}, ${keyScan}, ${extended}, [UIntPtr]::Zero)`,
    `[K]::keybd_event(${code}, ${keyScan}, ${extended + 2}, [UIntPtr]::Zero)`,
    ...held.map(
      (vk) => `[K]::keybd_event(${vk}, ${scanOf(vk)}, 2, [UIntPtr]::Zero)`,
    ),
  ].join("; ")
}

const LINUX_KEYS: Record<string, string> = {
  Delete: "Delete",
  Escape: "Escape",
  Backspace: "BackSpace",
  Enter: "Return",
  ArrowUp: "Up",
  ArrowDown: "Down",
}
const LINUX_MODIFIERS: Record<string, string> = {
  Mod: "ctrl",
  Shift: "shift",
  Alt: "alt",
}

// a dialog of the system in front could keep them waiting forever
const press = (command: string, args: string[]) => {
  execFileSync(command, args, { timeout: 20_000 })
}

export const pressKeys = (pid: number, keys: string) => {
  const { key, modifiers } = parse(keys)
  switch (process.platform) {
    case "darwin": {
      const using = modifiers.map((m) => MAC_MODIFIERS[m]).join(", ")
      const code = MAC_KEY_CODES[key]
      press("osascript", [
        "-e",
        `tell application "System Events" to ${
          code === undefined
            ? `keystroke "${key.toLowerCase()}"`
            : `key code ${code}`
        }${using === "" ? "" : ` using {${using}}`}`,
      ])
      return
    }
    case "win32":
      press("powershell", [
        "-NoProfile",
        "-Command",
        windowsScript(pid, key, modifiers),
      ])
      return
    default:
      press("xdotool", [
        "key",
        [
          ...modifiers.map((m) => LINUX_MODIFIERS[m]),
          LINUX_KEYS[key] ?? key.toLowerCase(),
        ].join("+"),
      ])
  }
}
