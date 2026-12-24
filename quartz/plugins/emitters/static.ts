import { FilePath, QUARTZ, joinSegments } from "../../util/path"
import { QuartzEmitterPlugin } from "../types"
import fs from "fs"
import { glob } from "../../util/glob"
import { dirname } from "path"

export const Static: QuartzEmitterPlugin = () => ({
  name: "Static",
  async *emit({ argv, cfg }) {
    const staticPath = joinSegments(QUARTZ, "static")
    const fps = await glob("**", staticPath, cfg.configuration.ignorePatterns)
    const outputStaticPath = joinSegments(argv.output, "static")
    await fs.promises.mkdir(outputStaticPath, { recursive: true })
    for (const fp of fps) {
      const src = joinSegments(staticPath, fp) as FilePath
      const dest = joinSegments(outputStaticPath, fp) as FilePath
      await fs.promises.mkdir(dirname(dest), { recursive: true })
      await fs.promises.copyFile(src, dest)
      yield dest
    }

    // Local addition: anything in quartz/site-root is served from the top of the site,
    // so quartz/site-root/kei-os becomes /kei-os/
    const rootPath = joinSegments(QUARTZ, "site-root")
    if (fs.existsSync(rootPath)) {
      for (const fp of await glob("**", rootPath, cfg.configuration.ignorePatterns)) {
        const dest = joinSegments(argv.output, fp) as FilePath
        await fs.promises.mkdir(dirname(dest), { recursive: true })
        await fs.promises.copyFile(joinSegments(rootPath, fp) as FilePath, dest)
        yield dest
      }
    }
  },
  async *partialEmit() {},
})
