/**
 * The Raven · the stories bobdub has said yes to, one file each in `community/`.
 *
 * A file is a story exactly as the app wraps it, so adding one means adding a
 * file and nothing else. They are shown in the order of their names.
 * stories.test.ts checks that every one can be read. See docs/fan-stories.md.
 */
import { readIn, type Signed } from "./stories"

const files = import.meta.glob<string>("./community/*.txt", { query: "?raw", import: "default", eager: true })

export const COMMUNITY: ReadonlyArray<Signed & { id: string }> = Object.keys(files)
  .sort()
  .flatMap((file) => {
    const read = readIn(files[file])
    return read.is === "story" ? [{ id: file.replace(/^.*\/|\.txt$/g, ""), story: read.story, by: read.by, agreed: read.agreed }] : []
  })
