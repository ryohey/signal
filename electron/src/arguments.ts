import { app } from "electron"

// The file the app was started with, as with a double click on it on Windows.
export const getArgument = () => {
  // while developing, the first argument is the folder of the app
  const args = process.argv.slice(app.isPackaged ? 1 : 2)
  return args.find((arg) => !arg.startsWith("-")) ?? null
}
