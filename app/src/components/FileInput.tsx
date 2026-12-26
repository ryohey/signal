import type { ChangeEvent, FC, PropsWithChildren } from "react"

const fileInputID = "OpenButtonInputFile"

/**
 * Do not put this in a menu: the menu closes when the file dialog opens, and
 * the field is gone before a file is picked. Use `pickFile` there.
 */
export const FileInput: FC<
  PropsWithChildren<{
    onChange: (e: ChangeEvent<HTMLInputElement>) => void
    accept?: string
    id?: string
  }>
> = ({ onChange, children, accept, id }) => (
  <>
    <input
      accept={accept}
      style={{ display: "none" }}
      id={id ?? fileInputID}
      type="file"
      onChange={onChange}
    />
    <label htmlFor={id ?? fileInputID}>{children}</label>
  </>
)
