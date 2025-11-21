
import forge from 'node-forge'
import { join } from "path"
import { readFileString } from './helpers.js'
import { CERTIFICATE_NAME, CERTIFICATE_PASSWORD, KEYS_FOLDER, PRIVATE_KEY_NAME, WWDR_NAME, BASE_DIRECTORY } from './constants.js'


// Create a PKCS #7 detached signature for `manifest.json`
// bash command: openssl smime -binary -sign -certfile ../WWDR.pem -signer ../pass_cert.pem -inkey ../pass_key.pem -in manifest.json -out signature -outform DER -passin pass:<YourPassword>
export async function createSignature(manifest: string): Promise<Buffer<ArrayBuffer>> {
    const keysFolder = join(BASE_DIRECTORY, KEYS_FOLDER)
    // private key from Certificates.p12
    const privateKeyString = await readFileString(join(keysFolder, PRIVATE_KEY_NAME))
    const privateKey = forge.pki.decryptRsaPrivateKey(privateKeyString, CERTIFICATE_PASSWORD)

    // certificate from Certificates.p12
    const certificateString = await readFileString(join(keysFolder, CERTIFICATE_NAME))
    const passCertificate = forge.pki.certificateFromPem(certificateString)

    // wwdr certificate
    const wwdrString = await readFileString(join(keysFolder, WWDR_NAME))
    const wwdrCertificate = forge.pki.certificateFromPem(wwdrString)

    const p7 = forge.pkcs7.createSignedData()
    p7.content = forge.util.createBuffer(manifest, "utf8")
    // add wwdr as intermediate certificate
    p7.addCertificate(wwdrCertificate)
    p7.addCertificate(passCertificate)

    p7.addSigner({
        key: privateKey,
        certificate: passCertificate,
        digestAlgorithm: forge.pki.oids.sha1,
        authenticatedAttributes: [
            {
                type: forge.pki.oids.contentType,
                value: forge.pki.oids.data,
            },
            {
                type: forge.pki.oids.messageDigest,
            },
            {
                type: forge.pki.oids.signingTime,
            },
        ],
    })

    // Sign the data in detached mode
    p7.sign({ detached: true })

    const signature = forge.asn1.toDer(p7.toAsn1()).getBytes()
    return Buffer.from(signature, "binary")
}

// calculate sha1 hash
// bash command: openssl sha1 <filename>
export function calculateSHA1Hash(bytes: Buffer): string {
    const hash = forge.md.sha1.create()
    hash.update(bytes.toString("binary"))
    return hash.digest().toHex()
}
