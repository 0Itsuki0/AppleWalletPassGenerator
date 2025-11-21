import express, { Request, Response } from "express"
import { formatDate, readFileAsBuffer, validateColor } from "./helpers.js"
import { join } from "path"
import { IMAGE_ASSESTS_FOLDER, IMAGE_ASSET_NAMES, MIME_TYPE, BASE_DIRECTORY, } from "./constants.js"
import { createPKPass } from "./pkpass.js"
import { PassConfigurationParameters } from "./types.js"

const app = express()
const PORT = 8080

app.use(express.json({}))

app.post("/generate", async (req: Request, res: Response) => {
    const parseResult = PassConfigurationParameters.safeParse(req.body)
    if (!parseResult.success) {
        res.status(500).send({
            error: "true",
            message: parseResult.error.message
        })
        return
    }
    const configuration: PassConfigurationParameters = parseResult.data
    if (!validateColor(configuration.foregroundColor)) {
        res.status(500).send({
            error: "true",
            message: "Invalid ForegroundColor. Need to be specified as a CSS-style RGB triple, such as rgb(100, 10, 110)."
        })
        return
    }
    if (!validateColor(configuration.backgroundColor)) {
        res.status(500).send({
            error: "true",
            message: "Invalid BackgroundColor. Need to be specified as a CSS-style RGB triple, such as rgb(100, 10, 110)."
        })
        return
    }

    const validatedDate = configuration.relevantDates.map((d) => formatDate(d))
    if (!validatedDate.every((v) => v !== null)) {
        res.status(500).send({
            error: "true",
            message: "RelevantDates Contains invalid date."
        })
        return
    }
    configuration.relevantDates = validatedDate

    const assetsFolder = join(BASE_DIRECTORY, IMAGE_ASSESTS_FOLDER)
    const images: { name: string, content: Buffer }[] = []
    for (const imageName of IMAGE_ASSET_NAMES) {
        const path = join(assetsFolder, imageName)
        const bytes = await readFileAsBuffer(path)
        images.push({
            name: imageName,
            content: bytes
        })
    }

    const zip = await createPKPass(images, configuration)

    res.set({
        'Content-Type': MIME_TYPE,
        'Content-disposition': `attachmentfilename=pass.pkpass`,
        'Content-Length': zip.length,
    })
    res.status(200).send(zip)
})


app.listen(PORT, () => {
    console.log(`Apple Pass Generation Server listening on port ${PORT}`)
})

process.on('SIGINT', async () => {
    console.log('Shutting down server...')
    process.exit(0)
})
