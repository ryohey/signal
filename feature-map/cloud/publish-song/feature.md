# Publish a song

## What it does

Makes a song that is saved in the cloud available for other people to listen to, and gives a link to share it. It can be made private again.

## Ways in

- Choose Publish in the File menu while signed in, then press Publish in the dialog: `publish`
- Make it private again with Unpublish in the same dialog: `unpublish`
- Open the dialog of a song that is already published: `reopen-dialog`
- Copy the link with the Copy button, open the page of the song by clicking the sentence above the link, or share the link with the buttons for X, Facebook, WhatsApp, VK, Weibo, and email: `share-link`

## Rules

- [observed] The dialog, titled Publish Song, first explains publishing and offers Publish. `publish`
- [observed] After publishing, the dialog says that the song is published and offers Unpublish. `publish`
- [observed] A published song is listed by its name on the page with published songs. `publish`
- [observed] Unpublish brings the dialog back to offering Publish, and the song leaves the list of published songs. `unpublish`
- [observed] A song stays published after it is changed and saved again. The dialog then shows the Copy button for the link, and Unpublish. `reopen-dialog`
- [observed] The link leads to the page of the song. Copy puts it on the clipboard, and every button passes it on, most with a text about a new track on signal. `share-link`
- [observed] Signed out, the File menu has no Publish. `not-offered`
- [observed] Signed in, Publish is not offered before the song is saved in the cloud. `not-offered`
- [observed] Publish stays offered while a song saved in the cloud has unsaved changes. `not-offered`

## Pitfalls

- A song opened from a file is not in the cloud yet. Change something and choose Save before looking for Publish.
