import archiver from 'archiver'
import { PassThrough } from 'stream'

// create zip from files without compression
export async function createZip(files: { name: string, content: Buffer }[]): Promise<Buffer> {
    const passThrough = new PassThrough()
    const archive = archiver('zip', {
        zlib: { level: 0 } // we don't actually need to compress it but only bundling it.
    })

    archive.pipe(passThrough)

    for (const file of files) {
        archive.append(file.content, { name: file.name })
    }

    await archive.finalize()

    return new Promise<Buffer>((resolve, reject) => {
        const chunks: Buffer[] = []
        passThrough.on('data', chunk => chunks.push(chunk))
        passThrough.on('end', () => resolve(Buffer.concat(chunks)))
        passThrough.on('error', reject)
    })
}
