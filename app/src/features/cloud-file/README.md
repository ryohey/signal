# Cloud File Feature

## Purpose

Work with songs saved in the cloud.

## Entry Point

`CloudFileDialog` is the file browser. It lists the user's cloud songs in a sortable `CloudFileList` and opens the selected song. The `useCloudFile` hook runs the flows behind it, such as open, save, and publish.

## Responsibilities

- Open, save, save as, rename, and delete cloud songs.
- Import and export files. Publish songs.
- A sortable browser for the user's cloud songs.
- Progress, confirmation, and errors for each step.

## Design Notes

- Long operations confirm when needed and report progress.
- Cloud access uses the API package. This feature only runs the user flow.
- `/edit?song=<id>` opens a cloud song. A public song of somebody else opens as a new song that is not in the cloud, also without signing in. `useOpenSongFromUrl` reads the address at the start, and `services/reactions.ts` keeps it up to date while a cloud song is open.
- Other devices and AI apps can change the open song. `CloudSongUpdateNotice` watches its document in Firestore and offers to reload. A save sends the time of the version that it is based on, and the backend refuses it when there is a newer one. `useCloudFile` then asks whether to overwrite or to reload. `cloudSongVersion.ts` keeps the known versions, so that the own saves show no notice.
