import { openDB } from 'idb'
import type { AppData } from '../types/domain'
import { emptyData } from '../lib/data'
import { appDataSchema } from './schema'

const HANDLE_KEY = 'personal-work-life-folder'
const FILE = 'personal-work-life-data.json'
let handle: FileSystemDirectoryHandle | undefined
let queue = Promise.resolve()
const db = typeof indexedDB === 'undefined' ? undefined : openDB('personal-work-life', 1, { upgrade(database) { database.createObjectStore('handles') } })
const getHandle = async () => db ? (await db).get('handles', HANDLE_KEY) as Promise<FileSystemDirectoryHandle | undefined> : undefined
const setHandle = async (value: FileSystemDirectoryHandle) => { if (db) await (await db).put('handles', value, HANDLE_KEY) }

export type StorageStatus = 'disconnected'|'saved'|'saving'|'error'
export const storage = {
  async chooseFolder() {
    handle = await (window as any).showDirectoryPicker({ mode: 'readwrite' })
    await setHandle(handle!)
    return this.load()
  },
  async reconnect() {
    handle = await getHandle()
    if (!handle || await (handle as any).queryPermission({ mode: 'readwrite' }) !== 'granted') return false
    return true
  },
  async requestPermission() {
    if (!handle) return false
    return (await (handle as any).requestPermission({ mode: 'readwrite' })) === 'granted'
  },
  connected: () => Boolean(handle),
  async load(): Promise<AppData> {
    if (!handle) return emptyData()
    try {
      const fileHandle = await handle.getFileHandle(FILE)
      const raw = JSON.parse(await (await fileHandle.getFile()).text())
      return appDataSchema.parse(raw) as AppData
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotFoundError') { await this.save(emptyData()); return emptyData() }
      throw error
    }
  },
  async save(data: AppData) {
    if (!handle) throw new Error('Choose a local data folder first.')
    queue = queue.then(async () => {
      const fileHandle = await handle!.getFileHandle(FILE, { create: true })
      const writable = await fileHandle.createWritable()
      await writable.write(JSON.stringify(data, null, 2))
      await writable.close()
    })
    return queue
  },
  async backup(data: AppData) {
    if (!handle) throw new Error('Choose a local data folder first.')
    const backups = await handle.getDirectoryHandle('backups', { create: true })
    const name = `backup-${new Date().toISOString().replace(/[:.]/g,'-')}.json`
    const file = await backups.getFileHandle(name, { create: true }); const writable = await file.createWritable()
    await writable.write(JSON.stringify(data, null, 2)); await writable.close(); return name
  },
  async restore(file: File): Promise<AppData> {
    const raw = appDataSchema.parse(JSON.parse(await file.text())) as AppData
    await this.save(raw); return raw
  }
}
