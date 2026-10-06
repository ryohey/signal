import type { PluginOptions } from "babel-plugin-react-compiler"

// React Compiler runs in opt-in mode: only components/hooks containing the
// "use memo" directive are compiled. Add the directive per component as it is
// verified to follow the Rules of React.
const options: Partial<PluginOptions> = {
  compilationMode: "annotation",
  logger: {
    logEvent(filename, event) {
      // Surface bailouts of opted-in components; otherwise they silently stay uncompiled.
      if (event.kind === "CompileError" || event.kind === "PipelineError") {
        console.warn(`[react-compiler] ${filename}:`, event)
      }
    },
  },
}

export const reactCompilerBabelConfig = {
  plugins: [["babel-plugin-react-compiler", options]],
}
