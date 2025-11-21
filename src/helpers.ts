import fs from 'fs/promises'

export async function readFileString(path: string): Promise<string> {
    return await fs.readFile(path, "utf8")
}

export async function readFileAsBuffer(path: string): Promise<Buffer> {
    return await fs.readFile(path)
}
export function formatDate(str: string): string | null {
    const date = new Date(str)
    if (isNaN(date.valueOf())) {
        return null
    }
    return date.toISOString()
}

export function validateColor(str: string): boolean {
    const regex = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/
    const match = str.match(regex)
    if (!match) {
        return false
    }
    const components = match.slice(1, 4).map(Number).map((v) => v >= 0 && v <= 255)
    return components.every((v) => v === true)
}
