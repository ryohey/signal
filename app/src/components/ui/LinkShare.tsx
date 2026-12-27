import { css } from "@emotion/react"

import type { FC } from "react"
import {
  EmailLegacyIcon,
  EmailShareButton,
  FacebookLegacyIcon,
  FacebookShareButton,
  VKLegacyIcon,
  VKShareButton,
  WeiboLegacyIcon,
  WeiboShareButton,
  WhatsappLegacyIcon,
  WhatsappShareButton,
  XLegacyIcon,
  XShareButton,
} from "react-share"
import { CopyTextForm } from "./CopyTextForm"

export interface LinkShareProps {
  url: string
  text: string
}

const buttonsStyle = css`
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(32px, 1fr));
  grid-gap: 0.5rem;

  & > button:hover {
    opacity: 0.8;
  }
`

export const LinkShare: FC<LinkShareProps> = ({ url, text }) => {
  return (
    <>
      <CopyTextForm text={url} />
      <div css={buttonsStyle}>
        <XShareButton url={url} text={text}>
          <XLegacyIcon size={32} round />
        </XShareButton>
        <FacebookShareButton url={url}>
          <FacebookLegacyIcon size={32} round />
        </FacebookShareButton>
        <WhatsappShareButton url={url} message={text}>
          <WhatsappLegacyIcon size={32} round />
        </WhatsappShareButton>
        <VKShareButton url={url} shareTitle={text}>
          <VKLegacyIcon size={32} round />
        </VKShareButton>
        <WeiboShareButton url={url} shareTitle={text}>
          <WeiboLegacyIcon size={32} round />
        </WeiboShareButton>
        <EmailShareButton url={url} subject="Check out this song on signal">
          <EmailLegacyIcon size={32} round />
        </EmailShareButton>
      </div>
    </>
  )
}
