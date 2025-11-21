import { join, dirname } from "path"
import { fileURLToPath } from 'url'

// pass identifier register and used to export the Certificates below
export const PASS_TYPE_IDENTIFIER = "pass.com.itsuki.giftcard"
// apple developer account team identifier
export const TEAM_IDENTIFIER = "..."
// anything works
export const ORGANIZATION_NAME = "Ituski World"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
export const BASE_DIRECTORY = join(__dirname, "..")

// default iamges to be used.
export const IMAGE_ASSESTS_FOLDER = "assets"
export const IMAGE_ASSET_NAMES = [
    "thumbnail.png",
    "thumbnail@2x.png",
    "icon.png",
    "icon@2x.png",
    "logo.png",
    "logo@2x.png"
]


// Keys
export const KEYS_FOLDER = "keys"
// private key obtained from Certificates.p12
export const PRIVATE_KEY_NAME = "pass_key.pem"
// certificate obtained from Certificates.p12
export const CERTIFICATE_NAME = "pass_cert.pem"
// password specified while exporting the certificate
export const CERTIFICATE_PASSWORD = ""
// Apple WWDR certificate
// Use G4 instead of G6: https://www.apple.com/certificateauthority/
// Otherwise forge will fail to read it with error `OID is not RSA`.
export const WWDR_NAME = "WWDRG4.pem"


// other constants
// DO NOT CHANGE.
export const PASS_JSON_NAME = "pass.json"
export const SIGNATURE_NAME = "signature"
export const MANIFEST_NAME = "manifest.json"
export const MIME_TYPE = "application/vnd.apple.pkpass"
