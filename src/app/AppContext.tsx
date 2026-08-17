import { createContext, useContext, useEffect, useState } from 'react'
import type { AppData } from '../types/domain'
import { emptyData } from '../lib/data'
import { storage, type StorageStatus } from '../storage/repository'

type AppContextValue = { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>>; status: StorageStatus; connect: () => Promise<void>; backup: () => Promise<string>; restore: (file: File) => Promise<void> }
const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData)
  const [status, setStatus] = useState<StorageStatus>('disconnected')
  useEffect(() => { storage.reconnect().then(async ok => { if (ok) { setData(await storage.load()); setStatus('saved') } }).catch(()=>setStatus('error')) }, [])
  useEffect(() => {
    if (!storage.connected()) return
    setStatus('saving')
    const timer = window.setTimeout(() => storage.save(data).then(()=>setStatus('saved')).catch(()=>setStatus('error')), 250)
    return () => window.clearTimeout(timer)
  }, [data])
  const connect = async () => { setStatus('saving'); const loaded = await storage.chooseFolder(); setData(loaded); setStatus('saved') }
  const backup = async () => storage.backup(data)
  const restore = async (file: File) => { setStatus('saving'); setData(await storage.restore(file)); setStatus('saved') }
  return <AppContext.Provider value={{ data, setData, status, connect, backup, restore }}>{children}</AppContext.Provider>
}
export const useApp = () => { const value = useContext(AppContext); if (!value) throw new Error('AppProvider missing'); return value }

