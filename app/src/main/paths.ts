// a default import, so plain Node (local recording checks) can load this file too
import electron from 'electron'
import { existsSync, readFileSync, renameSync } from 'node:fs'
import { isAbsolute, join } from 'node:path'

/** One profile folder however Turcopoles is started (dev, packaged): ~/Library/Application Support/Turcopoles. TURCOPOLES_USER_DATA uses a separate one (tests) */

/** A profile written before the old identifier was removed. Moves the database once, including its WAL. */
export function adoptLegacyProfile(dir: string): void {
  const next = join(dir, 'turcopoles.db')
  const prev = join(dir, 'yogurt.db')
  if (existsSync(next) || !existsSync(prev)) return
  renameSync(prev, next)
  for (const suffix of ['-shm', '-wal']) if (existsSync(prev + suffix)) renameSync(prev + suffix, next + suffix)
}

export const userDataDir = (): string => process.env.TURCOPOLES_USER_DATA ?? process.env.YOGURT_USER_DATA ?? join(electron.app.getPath('appData'), 'Turcopoles')

/**
 * Where the downloaded models live (5 to 12 GB): TURCOPOLES_MODELS_DIR, else the folder the Windows installer asked for
 * (build/installer.nsh writes it to models-dir.txt, UTF-16 with a byte-order mark), else <profile>/models.
 * Settings, meetings and logs stay in the profile either way.
 */
export const modelsFolder = (): string => {
  const env = process.env.TURCOPOLES_MODELS_DIR ?? process.env.YOGURT_MODELS_DIR
  if (env && isAbsolute(env)) return env
  try {
    const raw = readFileSync(join(userDataDir(), 'models-dir.txt'))
    const text = raw[0] === 0xff && raw[1] === 0xfe ? raw.subarray(2).toString('utf16le') : raw.toString('utf8')
    const chosen = text.trim()
    if (chosen && isAbsolute(chosen)) return chosen
  } catch { /* no folder chosen */ }
  return join(userDataDir(), 'models')
}

/** Test mode: stand-ins for everything that needs a model, the microphone or a calendar */
export const isFake = (): boolean => process.env.TURCOPOLES_FAKE === '1'

/**
 * A preview (preview.ts): test mode beside the Turcopoles that is really in use. What the two would share is left
 * alone: no shortcut is taken from it, the keychain is not asked, and nothing is uploaded.
 */
export const isPreview = (): boolean => process.env.TURCOPOLES_PREVIEW === '1'
