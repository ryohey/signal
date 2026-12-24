// Lets the app write to the dropped file. Null in browsers that cannot do that.
export const getDroppedFileHandle = async (
  dataTransfer: DataTransfer,
): Promise<FileSystemFileHandle | null> => {
  const item = Array.from(dataTransfer.items).find((i) => i.kind === "file")
  if (item === undefined || !("getAsFileSystemHandle" in item)) {
    return null
  }
  try {
    const handle = await item.getAsFileSystemHandle()
    return handle?.kind === "file" ? (handle as FileSystemFileHandle) : null
  } catch (e) {
    console.warn("Failed to get the handle of the dropped file:", e)
    return null
  }
}
