
import { z } from 'zod'

export const PassFieldContent = z.looseObject({
    value: z.string(),
    label: z.string().optional(),
})

export type PassFieldContent = z.infer<typeof PassFieldContent>

export const PassConfigurationParameters = z.looseObject({
    backgroundColor: z.string(),
    foregroundColor: z.string(),
    logoText: z.string(),
    relevantDates: z.array(z.string()),
    barcodeMessage: z.string().optional(),
    primaryField: PassFieldContent.optional(),
    secondaryField: PassFieldContent.optional()
})

export type PassConfigurationParameters = z.infer<typeof PassConfigurationParameters>
