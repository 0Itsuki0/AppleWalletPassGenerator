# Apple Wallet Pass Generator

An serverless API endpoint for generating Apple wallet pass based on some configurations.

For more details, please refer to my article [SwiftUI + Typescript: Create Your OWN Wallet Pass You Like!](https://medium.com/@itsuki.enjoy/swiftui-create-your-own-wallet-pass-you-like-with-a-typescript-endpoint-f9989c3dfba5)

## Configuration Parameters

```typescript
export const PassConifgurationParameters = z.looseObject({
    backgroundColor: z.string(),
    foregroundColor: z.string(),
    logoText: z.string(),
    relevantDates: z.array(z.string()),
    barcodeMessage: z.string().optional(),
    primaryField: PassFieldContent.optional(),
    secondaryField: PassFieldContent.optional()
})
```

Please change the configuration parameters based on your need.


## Set up
1. Create Keys needed to sign the pass
        - [Register a pass type identifier](https://developer.apple.com/documentation/walletpasses/building-a-pass#Create-a-Pass-Type-Identifier) in the Certificates, Identifiers & Profiles area of the Apple Developer account
    - [Create a certificate signing request (CSR)](https://developer.apple.com/help/account/create-certificates/create-a-certificate-signing-request)
    - [Generate the signing certificate (.cer)](https://developer.apple.com/documentation/walletpasses/building-a-pass#Generate-a-Signing-Certificate) in the Certificates, Identifiers & Profiles area of the Apple Developer account
    - Download the certificate and Export the it as `.p12` using Keychain Access
    - Create the `pem` files for pass certificate and the private key

    ```bash
    # certificate pem
    openssl pkcs12 -in Certificates.p12 -legacy -clcerts -nokeys -out pass_cert.pem -passin pass:

    # private key pem
    # Replace the <YourPassword> placeholder with the one you have specified while exporting the certificate.
    openssl pkcs12 -in Certificates.p12 -legacy -nocerts -out pass_key.pem -passin pass: -passout pass:<YourPassword>
    ```

    - Export [WWDR Intermediate certificate](https://www.apple.com/certificateauthority) as `pem`
        - You should already have it in the keychain, if not, downloaded it from [Apple's site](https://www.apple.com/certificateauthority)
        - **G6 will not work and G4 is needed.**
2. Add the pem keys above to the [keys](./keys/) directory with the following name.
    - certificate pem: `pass_cert.pem`
    - private key pem: `pass_key.pem`
    - WWDR Intermediate certificate: `WWDRG4.pem`
3. Moidfy the following variables in [`constant.ts`](./src/constants.ts)
    - `PASS_TYPE_IDENTIFIER`: the one registered above
    - `TEAM_IDENTIFIER`: apple developer account team identifier
    - `ORGANIZATION_NAME`: an organization name
    - `CERTIFICATE_PASSWORD`: password specified while exporting the certificate as p12
4. Run `npm install` to install necessary dependency
5. Run `npm run dev` to start the server listening to port 8080.
    - We can then post to `/generate` with the configuration parameters to create the `.pkpass` bundle.
