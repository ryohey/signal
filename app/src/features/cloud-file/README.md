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

## Version history

Open File → Version history for a cloud song. Naming the current version captures
the editor buffer, including unsaved changes. Naming a past save preserves its
original timestamp. Opening a version loads an unsaved draft of the same song.
Saving that draft creates a new manual version. Only a manual save updates the
song that other listeners can play.

The editor keeps the 10-second local recovery copy. While a cloud song is dirty,
it sends the first draft on the next tick and subsequent changes at least 60
seconds apart. A failed upload is retried on the next tick. The last successful
upload is compared by song ID, title and MIDI bytes. A manual save resets this
comparison. Reopening the song normally loads its last manual save.

Deploy the API and Firestore index exemptions from signal-backend before
releasing the editor. The authenticated /songs/:id/versions routes use the
existing Hono client. Only the owner can access the history. A legacy song's
previous content enters history on its first manual update.

## Firestore sizing and cost

Each song keeps up to 30 unnamed automatic, 50 unnamed manual and 50 named
versions. Naming a version removes it from automatic rotation. At the named
limit, additional names are rejected and existing names can still be edited.
When the automatic count reaches 30, the server preserves the 15 most recent
edits, then selects the latest older snapshot per UTC hour within 24 hours and
per UTC day within seven days. Daily checkpoints take priority over additional
hours. Each pass removes up to six unselected snapshots in the same transaction
as the save. Further cleanup waits until the next time the limit is reached.
This is a capacity policy, not a scheduled expiration.

Each MIDI snapshot uses its own binary document with the existing 1,020 KiB
upload limit. The directory contains only metadata. With 100 KiB files, 130
snapshots use about 12.7 MiB per song before metadata, indexes and the live
copy. The [document limit](https://firebase.google.com/docs/firestore/quotas)
is 1 MiB.

Ordinary requests without retries use the following document operations.

| Operation | Reads | Writes | Deletes |
| --- | ---: | ---: | ---: |
| List or open one version | 2 | 0 | 0 |
| Automatic or named snapshot | 2 | 2 | 0–6 |
| Rename | 2 | 1 | 0 |
| New song | 0 | 4 | 0 |
| Manual update | 3 | 4 (5 on legacy migration) | 0–1 |

For example, 60 autosaves after rotation starts cost about $0.00015 in
document operations before free quota at the Standard Iowa on-demand rates.
Storage, Functions, network, retries and other actions are extra. Check the
actual database region against [Google Cloud pricing](https://cloud.google.com/firestore/pricing)
and [Firebase free quota](https://firebase.google.com/docs/firestore/pricing).
