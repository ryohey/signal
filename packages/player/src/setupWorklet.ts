const setups = new WeakMap<BaseAudioContext, Promise<void>>()

/** Adds the processor of the synths to the context, once for each context. */
export const setupWorklet = (context: BaseAudioContext): Promise<void> => {
  // Share the pending promise so concurrent callers wait for addModule
  const setup =
    setups.get(context) ??
    context.audioWorklet.addModule(
      new URL(
        "spessasynth_lib/dist/spessasynth_processor.min.js",
        import.meta.url,
      ),
    )
  setups.set(context, setup)
  return setup
}
