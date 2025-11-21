
import { MANIFEST_NAME, ORGANIZATION_NAME, PASS_JSON_NAME, PASS_TYPE_IDENTIFIER, SIGNATURE_NAME, TEAM_IDENTIFIER } from './constants.js'
import { v4 } from 'uuid'
import { calculateSHA1Hash, createSignature } from './signer.js'
import { createZip } from './zipper.js'
import { PassConfigurationParameters, PassFieldContent } from './types.js'

// create the bundle (zip) for the pass
// 1. Create pass.json based on the configuration
// 2. Create manifest by calculating the SHA1 Hash for the files
// 3. create signature for the manifest
// 4. Bundle into a zip (with extension .pkpass, MIME type: application/vnd.apple.pkpass)
//
// To create a bundle that contains multiple passes,
// 1. create a zip containing all the .pkpass for the passes that are part of the bundle
// 2. Set the mime type to application/vnd.apple.pkpasses
export async function createPKPass(images: { name: string, content: Buffer }[], configuration: PassConfigurationParameters): Promise<Buffer> {
    const passJson = createPassJson(configuration)
    const files: { name: string, content: Buffer }[] = [...images, {
        name: PASS_JSON_NAME,
        content: Buffer.from(passJson, "utf8")
    }]
    const manifest = createManifest(files)
    const signature = await createSignature(manifest)
    const filesToZip: { name: string, content: Buffer }[] = [
        ...images,
        {
            name: SIGNATURE_NAME,
            content: signature
        },
        {
            name: MANIFEST_NAME,
            content: Buffer.from(manifest, "utf8")
        },

        {
            name: PASS_JSON_NAME,
            content: Buffer.from(passJson, "utf8")
        },
    ]

    const zip: Buffer = await createZip(filesToZip)

    return zip
}


// sample manifest.json
// {
//     "thumbnail.png": "15e8d7b11500057ae9e82b96980557c61783fd5b",
//     "thumbnail@2x.png": "7c2246de0d5e6ed86df93c896772eaf600df1ab7",
//     "icon.png": "9a1553e03ff954a982bc12151481ce3fc1a6de08",
//     "icon@2x.png": "91c2858a419b1b64f68345363924b133a371b102",
//     "logo.png": "c1c2b83bfdc526f11ebf86948ea2561a6390f7d5",
//     "logo@2x.png": "a9e7fa72294aea674bc1d9c3b3005ee454ba4675",
//     "pass.json": "..."
// }
function createManifest(files: { name: string, content: Buffer }[]): string {
    const manifest: { [key: string]: string } = {}

    for (const file of files) {
        const hash = calculateSHA1Hash(file.content)
        manifest[file.name] = hash
    }

    console.log("`manifest.json` created: ", manifest)

    return JSON.stringify(manifest)
}

// sample pass.json
// {
//     "formatVersion": 1,
//     "passTypeIdentifier": "pass.com.example.giftcard",
//     "serialNumber": "001",
//     "teamIdentifier": "...",
//     "organizationName": "Itsuki World",
//     "description": "Sample Giftcard",
//     "logoText": "Itsuki Giftcard",
//     "foregroundColor": "rgb(231, 222, 175)",
//     "backgroundColor": "rgb(0, 126, 110)",
//     "barcodes": [
//         {
//             "message": "Gift From Itsuki",
//             "format": "PKBarcodeFormatQR",
//             "messageEncoding": "iso-8859-1"
//         }
//     ],
//     "generic": {
//          "primaryFields": [{
//              "value": "primary value",
//              "label": "primary label",
//              "key": "primaryFields"
//          }],
//          "secondaryFields": [{
//              "value": "secondaryFields value",
//              "label": "secondaryFields label",
//              "key": "secondaryFields"
//          }],
//      }
// }
export function createPassJson(configuration: PassConfigurationParameters): string {
    const relevantDates = configuration.relevantDates.map((d) => createRelevantDate(d))
    const barcodes = configuration.barcodeMessage ? [createBarcodeJson(configuration.barcodeMessage)] : []
    const generic: Record<string, Record<string, string>[]> = {}
    if (configuration.primaryField) {
        generic["primaryFields"] = [createPassFieldContentJson(configuration.primaryField)]
    }
    if (configuration.secondaryField) {
        generic["secondaryFields"] = [createPassFieldContentJson(configuration.secondaryField)]
    }

    const passJson = {
        formatVersion: 1,
        passTypeIdentifier: PASS_TYPE_IDENTIFIER,
        serialNumber: v4(),
        teamIdentifier: TEAM_IDENTIFIER,
        organizationName: ORGANIZATION_NAME,
        description: "Giftcard",
        logoText: configuration.logoText,
        foregroundColor: configuration.foregroundColor,
        backgroundColor: configuration.backgroundColor,
        barcodes: barcodes,
        relevantDates: relevantDates,
        generic: generic
    }

    console.log("`pass.json` created: ", passJson)
    return JSON.stringify(passJson)
}

function createRelevantDate(str: string): Record<string, string> {
    return {
        date: str
    }
}

function createBarcodeJson(message: string): Record<string, string> {
    const format = "PKBarcodeFormatQR"
    const messageEncoding = "iso-8859-1"
    const json = {
        message: message,
        format: format,
        messageEncoding: messageEncoding
    }

    return json
}

function createPassFieldContentJson(content: PassFieldContent): Record<string, string> {
    const json: Record<string, string> = {
        value: content.value,
        key: v4()
    }
    if (content.label) {
        json["label"] = content.label
    }
    return json
}