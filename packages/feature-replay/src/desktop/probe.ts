import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { loadSong } from "../featureMap.ts"
import { midiToSongState, songFileToMidi } from "../song.ts"
import { type DesktopApp, launchDesktopApp, waitUntilReady } from "./app.ts"

const root = path.resolve(import.meta.dirname, "../../../..")
const electronDir = process.env.ELECTRON_DIR ?? path.join(root, "electron")
const work = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "signal probe "))
const shots = path.join(root, "probe-shots")
fs.mkdirSync(shots, { recursive: true })
const mac = process.platform === "darwin"
const only = process.argv.slice(2)

const song = (name: string, file = `${name}.mid`) => {
  const p = path.join(work, file)
  fs.writeFileSync(p, songFileToMidi(loadSong(path.join(root, "feature-map"), name)))
  return p
}
const notes = (p: string) =>
  fs.existsSync(p)
    ? midiToSongState(new Uint8Array(fs.readFileSync(p))).tracks.map((t) => t.notes.length)
    : null
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const log = (k: string, v: unknown) => console.log(`  ${k}: ${JSON.stringify(v)}`)
const osa = (s: string) => {
  try { return execFileSync("osascript", ["-e", s], { encoding: "utf8", stdio: "pipe" }).trim() }
  catch (e) { return `ERR ${String((e as { stderr?: string }).stderr).slice(0, 300)}` }
}
const screen = (name: string) => {
  try {
    const f = path.join(shots, `${process.platform}-${name}.png`)
    if (mac) execFileSync("screencapture", ["-x", f])
    else if (process.platform === "win32")
      execFileSync("powershell", ["-NoProfile", "-Command", `Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object System.Drawing.Bitmap $b.Width,$b.Height; [System.Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size); $i.Save('${f}')`])
    else execFileSync("import", ["-window", "root", f])
  } catch (e) { log("screen failed", String(e).slice(0, 200)) }
}
let n = 0
const probe = async (name: string, run: (a: DesktopApp, ud: string) => Promise<void>, args: string[] = []) => {
  if (only.length > 0 && !only.includes(name)) return
  console.log(`\n## ${name}`)
  const ud = path.join(work, `ud${n++}`)
  let a: DesktopApp | undefined
  try {
    a = await launchDesktopApp({ electronDir, userData: ud, args })
    a.page.on("pageerror", (e) => log("pageerror", e.message))
    await run(a, ud)
  } catch (e) {
    log("EXCEPTION", String((e as Error).stack).slice(0, 600))
    screen(`${name}-exception`)
  }
  if (a) {
    try { process.kill(a.pid, "SIGKILL") } catch {}
    await sleep(500)
  }
  const l = [path.join(ud, "logs/main.log")].filter((f) => fs.existsSync(f))
  for (const f of l) log("mainlog", fs.readFileSync(f, "utf8").split("\n").filter((x) => /error/i.test(x)).slice(0, 5))
}
const drawNote = async (a: DesktopApp) => {
  const box = await a.page.locator("canvas").first().evaluateAll(() => {
    const c = [...document.querySelectorAll("canvas")].map((c) => c.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0]
    return { x: c.x + c.width / 2, y: c.y + c.height / 2 }
  })
  await a.page.mouse.click(box.x, box.y)
  await sleep(300)
}
const state = (a: DesktopApp) =>
  a.electron.evaluate(() => globalThis.__dialogs).catch((e) => `ERR ${String(e).slice(0, 80)}`)
const inputState = (a: DesktopApp) =>
  a.page.evaluate(() => ({ active: document.activeElement?.tagName, value: (document.activeElement as HTMLInputElement)?.value, dialogs: [...document.querySelectorAll('[role="dialog"]')].map((d) => (d as HTMLElement).innerText.slice(0, 60)) }))

await probe("menu", async (a) => {
  log("menu", await a.electron.evaluate(({ Menu }) => {
    const f = (m: Electron.Menu): unknown[] => m.items.filter((i) => i.type !== "separator").map((i) => (i.submenu ? { [i.label]: f(i.submenu) } : `${i.label}${i.accelerator ? ` [${i.accelerator}]` : ""}${i.enabled ? "" : " (off)"}`))
    return f(Menu.getApplicationMenu() as Electron.Menu)
  }))
  screen("menu")
  await a.chooseMenu("Help", "Support")
  log("links", (await state(a) as any).links)
})

await probe("save-keys", async (a) => {
  const target = path.join(work, "saved by key.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.save.push(t) }, target)
  await drawNote(a)
  log("title after draw", await a.title())
  await a.focus()
  a.press("Mod+S")
  await sleep(1500)
  screen("save-keys")
  log("title after key", await a.title())
  log("notes", notes(target))
  log("left in queue", (await state(a) as any).save)
  log("confirms", a.confirms)
})
await probe("save-menu", async (a) => {
  const target = path.join(work, "saved by menu.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.save.push(t) }, target)
  await drawNote(a)
  await a.chooseMenu("File", "Save")
  await sleep(1000)
  log("title", await a.title()); log("notes", notes(target))
  await drawNote(a)
  log("title2", await a.title())
  await a.chooseMenu("File", "Save")
  await sleep(1000)
  log("title3", await a.title()); log("notes", notes(target))
})
await probe("open-menu", async (a) => {
  const f = song("two-tracks", "日本語 song.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.chooseMenu("File", "Open"); await sleep(1500)
  log("title", await a.title())
  const out = path.join(work, "copy.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.save.push(t) }, out)
  await a.chooseMenu("File", "Save As"); await sleep(1000)
  log("title", await a.title()); log("same", [notes(f), notes(out)])
  log("name in file", midiToSongState(new Uint8Array(fs.readFileSync(out))).tracks.map((t) => t.name))
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, path.join(work, "gone.mid"))
  await a.chooseMenu("File", "Open"); await sleep(1000)
  log("missing file", a.confirms)
})
await probe("save-key-opened", async (a) => {
  const f = song("two-tracks", "opened.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.chooseMenu("File", "Open"); await sleep(1500)
  await drawNote(a)
  log("title before", await a.title())
  await a.focus(); a.press("Mod+S"); await sleep(1500)
  log("title after key", await a.title()); log("notes", notes(f)); screen("save-key-opened")
  a.press("Escape"); await sleep(500)
  await a.chooseMenu("File", "Save"); await sleep(800)
  log("title after menu", await a.title()); log("notes", notes(f))
})
await probe("open-key", async (a) => {
  const f = song("two-tracks", "open key.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.page.mouse.click(400, 300); await a.chooseMenu("Edit", "Undo")
  await a.focus(); a.press("Mod+O"); await sleep(1500)
  log("title after key in the piano roll", [await a.title(), a.confirms]); screen("open-key")
  a.press("Escape"); await sleep(500)
})
await probe("open-key-fresh", async (a) => {
  const f = song("two-tracks", "open key fresh.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.focus(); a.press("Mod+O"); await sleep(1500)
  log("title after key with nothing clicked", [await a.title(), await inputState(a)]); screen("open-key-fresh")
})
await probe("rename-track", async (a) => {
  const f = song("two-tracks", "rename.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.chooseMenu("File", "Open"); await sleep(1500)
  await a.page.getByText("CH 2", { exact: true }).click(); await sleep(600)
  log("dialog", await inputState(a))
  const field = a.page.locator('[role="dialog"] input').first()
  await field.fill(""); await a.focus(); await field.focus()
  for (const k of ["B", "T", "Q", "S"]) { a.press(k); await sleep(500) }
  log("typed b t q s", await field.inputValue()); log("state", await inputState(a)); screen("rename-track")
})
await probe("real-dialogs", async (a) => {
  const f = song("two-tracks", "real open.mid")
  await a.electron.evaluate(() => { globalThis.__realDialogs() })
  await a.focus()
  await a.chooseMenu("File", "Open"); await sleep(2500); screen("real-open")
  if (mac) {
    osa('tell application "System Events" to keystroke "g" using {command down, shift down}'); await sleep(1000)
    osa(`tell application "System Events" to keystroke "${f}"`); await sleep(1000); screen("real-open-typed")
    osa('tell application "System Events" to key code 36'); await sleep(1000)
    osa('tell application "System Events" to key code 36'); await sleep(2000)
  } else if (process.platform === "win32") {
    execFileSync("powershell", ["-NoProfile", "-Command", `$s = New-Object -ComObject WScript.Shell; $s.SendKeys('${f}'); Start-Sleep -Milliseconds 500; $s.SendKeys('{ENTER}')`]); await sleep(2500)
  }
  log("title", await a.title()); screen("real-opened")
  const g = path.join(work, "real save")
  await a.chooseMenu("File", "Save As"); await sleep(2500); screen("real-save")
  if (mac) {
    osa('tell application "System Events" to keystroke "g" using {command down, shift down}'); await sleep(1000)
    osa(`tell application "System Events" to keystroke "${work}"`); await sleep(1000)
    osa('tell application "System Events" to key code 36'); await sleep(1000)
    osa('tell application "System Events" to keystroke "a" using command down'); await sleep(200)
    osa('tell application "System Events" to keystroke "real save"'); await sleep(500); screen("real-save-typed")
    osa('tell application "System Events" to key code 36'); await sleep(2000)
  } else if (process.platform === "win32") {
    execFileSync("powershell", ["-NoProfile", "-Command", `$s = New-Object -ComObject WScript.Shell; $s.SendKeys('${g}'); Start-Sleep -Milliseconds 500; $s.SendKeys('{ENTER}')`]); await sleep(2500)
  }
  log("title", await a.title()); log("files", fs.readdirSync(work)); screen("real-saved")
  await drawNote(a)
  await a.electron.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0]?.close() }); await sleep(1500)
  screen("real-close-question")
})
await probe("undo-keys", async (a) => {
  const f = song("two-tracks", "undo.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.chooseMenu("File", "Open"); await sleep(1500)
  await a.focus()
  const count = async (label: string) => {
    await a.chooseMenu("File", "Save"); await sleep(600)
    log(label, notes(f))
  }
  await drawNote(a); await count("draw1")
  await drawNote(a); await count("click again")
  a.press("Mod+Z"); await sleep(600); await count("undo once")
  a.press("Mod+Y"); await sleep(600); await count("redo once")
  a.press("Mod+A"); await sleep(400)
  a.press("Mod+C"); await sleep(400)
  a.press("Mod+V"); await sleep(600); await count("select all, copy, paste")
  a.press("Mod+A"); await sleep(300); a.press("Delete"); await sleep(500); await count("select all, delete")
  a.press("Mod+Z"); await sleep(500); await count("undo")
  a.press("Mod+A"); await sleep(300); a.press("Mod+D"); await sleep(500); await count("select all, duplicate")
  a.press("Mod+A"); await sleep(300); a.press("T"); await sleep(600); log("T", await inputState(a)); screen("t-key")
  a.press("Escape"); await sleep(400)
  a.press("Q"); await sleep(600); log("Q", await inputState(a))
})
await probe("typing", async (a) => {
  const f = song("two-tracks", "typing.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.chooseMenu("File", "Open"); await sleep(1500)
  await a.page.keyboard.press("Escape")
  const row = a.page.getByText("Piano", { exact: false }).first()
  log("texts", await a.page.evaluate(() => document.body.innerText.slice(0, 300)))
  await row.dblclick({ timeout: 5000 }).catch((e) => log("dbl", String(e).slice(0, 100)))
  await sleep(500)
  log("focused", await inputState(a))
  // a field that always exists: the tempo
  await a.page.locator("input").first().click()
  log("focused", await inputState(a))
  await a.page.evaluate(() => {
    const i = document.createElement("input"); i.id = "probe"; i.style.cssText = "position:fixed;top:0;left:0;z-index:99999"; document.body.append(i); i.focus()
    ;(window as any).downs = []
    window.addEventListener("keydown", (e) => (window as any).downs.push(e.key), true)
  })
  await a.focus()
  await a.page.locator("#probe").focus()
  for (const k of ["T", "Q", "X", "Y"]) { a.press(k); await sleep(400) }
  log("typed t q x y", await inputState(a))
  log("keydowns", await a.page.evaluate(() => (window as any).downs))
  const v = () => a.page.locator("#probe").inputValue()
  await a.page.locator("#probe").focus()
  a.press("Mod+A"); await sleep(300)
  a.press("Mod+C"); await sleep(300)
  log("clipboard", await a.electron.evaluate(({ clipboard }) => clipboard.readText()))
  await a.electron.evaluate(({ clipboard }) => clipboard.writeText("PASTED"))
  a.press("Mod+V"); await sleep(400)
  log("after paste", await v())
  a.press("Mod+A"); await sleep(300)
  a.press("Mod+X"); await sleep(300)
  log("after cut", await v())
  await a.page.locator("#probe").fill("abc"); await a.page.locator("#probe").press("Home")
  a.press("Delete"); await sleep(300)
  log("after delete key", await v())
  await a.page.locator("#probe").fill("abc")
  a.press("Mod+Z"); await sleep(300)
  log("after undo", await v())
  await a.chooseMenu("File", "Save"); await sleep(600)
  log("song notes (3+?)", notes(f)); log("title", await a.title())
})
await probe("reload", async (a) => {
  log("url", a.page.url())
  await a.chooseMenu("View", "Reload"); await sleep(4000)
  log("url", a.page.url())
  log("title", await a.title())
  log("text", await a.page.evaluate(() => document.body.innerText.slice(0, 200)).catch((e) => String(e)))
  screen("reload")
})
await probe("reload-unsaved", async (a) => {
  await drawNote(a)
  await a.electron.evaluate(() => { globalThis.__dialogs.message.push(1, 0) })
  await a.chooseMenu("View", "Reload"); await sleep(2000)
  log("after cancel", [await a.title(), await state(a)])
  await a.chooseMenu("View", "Reload"); await sleep(2000)
  log("after close", await a.title().catch((e) => `gone ${String(e).slice(0, 80)}`))
})
await probe("close-window", async (a) => {
  await drawNote(a)
  const close = () => a.electron.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0]?.close() })
  await a.electron.evaluate(() => { globalThis.__dialogs.message.push(1, 0) })
  await close(); await sleep(1500)
  log("after cancel", [await a.title(), await state(a), a.confirms])
  await close(); await sleep(2000)
  log("after close", await a.title().catch((e) => `gone ${String(e).slice(0, 80)}`))
  let alive = true; try { process.kill(a.pid, 0) } catch { alive = false }
  log("process alive", alive)
  if (alive) {
    log("New without window", await a.chooseMenu("File", "New").then(() => "ok", (e) => String(e).slice(0, 200)))
    await sleep(500); log("windows", await a.title())
    const f = song("one-track", "after close.mid")
    log("open -a", (() => { try { return execFileSync("open", ["-a", path.join(electronDir, `out/signal-darwin-${process.arch}/signal.app`), f], { encoding: "utf8" }) } catch (e) { return String(e) } })())
    await sleep(3000); log("windows after opening a file", await a.title()); screen("open-after-close")
    await a.electron.evaluate(({ app }) => { app.emit("activate") }); await sleep(6000)
    log("windows after activate", await a.title())
  }
})
await probe("quit-unsaved", async (a) => {
  await drawNote(a)
  await a.electron.evaluate(() => { globalThis.__dialogs.message.push(1, 0) })
  await a.electron.evaluate(({ app }) => { setTimeout(() => app.quit(), 0) }); await sleep(2000)
  log("after cancel", [await a.title().catch((e) => `gone ${e}`), await state(a)])
  await a.electron.evaluate(({ app }) => { setTimeout(() => app.quit(), 0) }).catch(() => {}); await sleep(2500)
  let alive = true; try { process.kill(a.pid, 0) } catch { alive = false }
  log("alive after Close", alive)
  if (alive) log("windows", await a.title().catch((e) => String(e).slice(0, 80)))
})
await probe("quit-saved", async (a) => {
  await a.electron.evaluate(({ app }) => { setTimeout(() => app.quit(), 0) }); await sleep(2500)
  let alive = true; try { process.kill(a.pid, 0) } catch { alive = false }
  log("alive", alive)
})
await probe("window-size", async (a, ud) => {
  log("first", await a.electron.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds()))
  await a.electron.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0].setBounds({ x: 60, y: 60, width: 820, height: 610 }) })
  await sleep(500)
  await a.electron.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0].close() }); await sleep(1500)
  try { process.kill(a.pid, "SIGKILL") } catch {}
  const b = await launchDesktopApp({ electronDir, userData: ud })
  log("again", await b.electron.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds()))
  process.kill(b.pid, "SIGKILL")
})
await probe("soundfont-folder", async (a, ud) => {
  const dir = path.join(work, "sound fonts"); fs.mkdirSync(dir, { recursive: true })
  fs.copyFileSync(path.join(electronDir, "assets/soundfonts/A320U_drums.sf2"), path.join(dir, "drums.sf2"))
  fs.copyFileSync(path.join(electronDir, "assets/soundfonts/A320U_drums.sf2"), path.join(dir, "UPPER.SF2"))
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, dir)
  await a.chooseMenu("File", "Settings"); await sleep(800)
  await a.page.getByText("SoundFont", { exact: true }).first().click(); await sleep(500)
  await a.page.getByText("Add", { exact: true }).last().click(); await sleep(1500)
  await a.page.screenshot({ path: path.join(shots, `${process.platform}-soundfont.png`) })
  log("text", await a.page.evaluate(() => (document.querySelector('[role="dialog"]') as HTMLElement)?.innerText))
})
await probe("sign-in", async (a) => {
  await a.page.getByText("Sign in", { exact: false }).first().click(); await sleep(3000)
  log("windows", await a.electron.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map((w) => [w.getTitle(), w.webContents.getURL(), w.isMenuBarVisible()])))
  await a.electron.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes("auth"))?.close() }); await sleep(800)
  log("after closing", [await a.title(), await a.page.evaluate(() => document.body.innerText.slice(0, 150))])
})
await probe("autosave", async (a, ud) => {
  await drawNote(a); await sleep(45_000)
  try { process.kill(a.pid, "SIGKILL") } catch {}
  await sleep(1000)
  const b = await launchDesktopApp({ electronDir, userData: ud })
  log("restarted", [await b.title(), await inputState(b)])
  try { process.kill(b.pid, "SIGKILL") } catch {}
})


await probe("field-keys", async (a) => {
  const f = song("off-grid", "field.mid")
  await a.electron.evaluate((_, t) => { globalThis.__dialogs.open.push([t]) }, f)
  await a.chooseMenu("File", "Open"); await sleep(1500)
  await a.chooseMenu("Edit", "Select All"); await sleep(300)
  const ticks = async () => { await a.chooseMenu("File", "Save"); await sleep(600); return midiToSongState(new Uint8Array(fs.readFileSync(f))).tracks.map((t) => t.notes.map((n) => n.tick)) }
  log("ticks", await ticks())
  await a.page.getByText("CH 1", { exact: true }).first().click(); await sleep(600)
  const field = a.page.locator('[role="dialog"] input').first()
  await field.fill("abc"); await a.focus(); await field.focus()
  a.press("Q"); await sleep(500); log("typed q", [await field.inputValue(), await ticks()])
  await field.fill("abc"); await field.focus()
  await a.electron.evaluate(({ clipboard }) => clipboard.writeText("before"))
  a.press("Mod+A"); await sleep(400)
  log("selection", await field.evaluate((i: HTMLInputElement) => [i.selectionStart, i.selectionEnd]))
  await field.selectText()
  a.press("Mod+C"); await sleep(400); log("clipboard", (await a.electron.evaluate(({ clipboard }) => clipboard.readText())).slice(0, 40))
  await a.electron.evaluate(({ clipboard }) => clipboard.writeText("PASTED"))
  a.press("Mod+V"); await sleep(400); log("pasted", await field.inputValue())
  await field.fill("abc"); await field.selectText()
  a.press("Mod+X"); await sleep(400); log("cut", await field.inputValue())
  await field.fill("abc"); await field.press("Home")
  a.press("Delete"); await sleep(400); log("delete", [await field.inputValue(), await ticks()])
})
await probe("second-start", async (a, ud) => {
  const f = song("two-tracks", "second start.mid")
  const exe = process.platform === "win32" ? path.join(electronDir, "out/signal-win32-x64/signal.exe") : path.join(electronDir, `out/signal-darwin-${process.arch}/signal.app/Contents/MacOS/signal`)
  log("before", titles())
  const c = spawn(exe, [`--user-data-dir=${ud}`, f], { stdio: "ignore", detached: true }); c.unref()
  for (const s of [6, 10, 20]) { await sleep(s * 1000); log(`after +${s}s`, titles()) }
  screen("second-start")
  try { process.kill(c.pid as number, "SIGKILL") } catch {}
})
await probe("autosave-and-file", async (a, ud) => {
  await drawNote(a); await sleep(45_000)
  try { process.kill(a.pid, "SIGKILL") } catch {}
  await sleep(3000)
  const f = song("two-tracks", "autosave file.mid")
  if (mac) spawn("open", ["-n", "-a", path.join(electronDir, `out/signal-darwin-${process.arch}/signal.app`), f, "--args", `--user-data-dir=${ud}`], { stdio: "ignore" })
  else spawn(path.join(electronDir, "out/signal-win32-x64/signal.exe"), [`--user-data-dir=${ud}`, f], { stdio: "ignore", detached: true }).unref()
  await sleep(12_000); log("titles", titles()); screen("autosave-and-file")
})
if (mac) {
  await probe("close-then-open", async (a) => {
    const f = song("one-track", "after close 2.mid")
    a.press("Mod+W"); await sleep(1500)
    log("windows", await a.title())
    execFileSync("open", ["-a", path.join(electronDir, `out/signal-darwin-${process.arch}/signal.app`), f]); await sleep(5000)
    log("after open", await a.title())
    log("after dock click", osa('tell application "signal" to reopen')); await sleep(6000)
    log("windows", await a.title())
  })
  await probe("real-quit-key", async (a) => {
    await drawNote(a); await a.electron.evaluate(() => { globalThis.__dialogs.message.push(0) })
    await a.focus(); a.press("Mod+Q"); await sleep(3000)
    log("windows", await a.title().catch((e) => `gone ${String(e).slice(0, 60)}`))
    let alive = true; try { process.kill(a.pid, 0) } catch { alive = false }
    log("still running", alive)
  })
}
// Black box: started the way the system starts it, without Playwright
function titles() {
  if (mac) return osa('tell application "System Events" to get name of windows of (every process whose name is "signal")')
  if (process.platform === "win32") return execFileSync("powershell", ["-NoProfile", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Process signal -ErrorAction SilentlyContinue | Where-Object MainWindowTitle | ForEach-Object MainWindowTitle"], { encoding: "utf8" }).trim()
  try { return execFileSync("xdotool", ["search", "--name", " - signal$", "getwindowname", "%@"], { encoding: "utf8" }).trim() } catch { return "" }
}
if (only.includes("cold")) {
  console.log("\n## cold start with a file")
  const f = song("two-tracks", "cold start.mid")
  const g = song("one-track", "second.mid")
  const exe = mac ? path.join(electronDir, `out/signal-darwin-${process.arch}/signal.app`) : path.join(electronDir, "out", `signal-${process.platform}-${process.arch}`, process.platform === "win32" ? "signal.exe" : "signal")
  const start = (file: string) => {
    if (mac) spawn("open", ["-a", exe, file], { stdio: "ignore" })
    else spawn(exe, [...(process.platform === "linux" ? ["--no-sandbox"] : []), file], { stdio: "ignore", detached: true }).unref()
  }
  start(f); await sleep(12_000); log("titles", titles()); screen("cold")
  start(g); await sleep(8000); log("titles after a second file", titles()); screen("second")
  if (mac) {
    osa('tell application "signal" to quit'); await sleep(2000)
  } else if (process.platform === "win32") execFileSync("taskkill", ["/F", "/IM", "signal.exe"], { stdio: "ignore" })
  else try { execFileSync("pkill", ["-f", "signal-linux"]) } catch {}
}
console.log("\ndone")
process.exit(0)
