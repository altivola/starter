import { createContext, useContext } from 'react'

export type Locale = 'id' | 'en'
export const LocaleContext = createContext<Locale>('id')

export function useCopy() {
  const locale = useContext(LocaleContext)
  return (id: string, en: string) => (locale === 'id' ? id : en)
}
