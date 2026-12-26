/**
 * Lets the user pick a file in browsers without the File System Access API.
 * Returns null when nothing was picked.
 *
 * The field is not rendered by the caller, because a menu closes as soon as
 * the file dialog takes the focus, and would take its field with it.
 */
export const pickFile = (accept?: string): Promise<File | null> =>
  new Promise((resolve) => {
    const input = document.createElement("input")
    input.type = "file"
    if (accept !== undefined) {
      input.accept = accept
    }
    input.style.display = "none"

    const finish = () => {
      input.remove()
      resolve(input.files?.item(0) ?? null)
    }
    input.addEventListener("change", finish)
    input.addEventListener("cancel", finish)

    // Safari may drop a field that is not in the document
    document.body.append(input)
    input.click()
  })
