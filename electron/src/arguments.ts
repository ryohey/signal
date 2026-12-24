import { app } from "electron"
import path from "path"

// The file the app was started with, as with a double click on it on Windows.
export const getArgument = () => {
  // while developing, the first argument is the folder of the app
  const args = process.argv.slice(app.isPackaged ? 1 : 2)
  const file = args.find((arg) => !arg.startsWith("-"))
  return file === undefined ? null : path.resolve(file)
}
