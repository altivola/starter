import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link, Outlet, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth'
import { type Locale, LocaleContext } from '@/lib/locale'

export const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: Layout,
})

function Layout() {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [locale, setLocale] = useState<Locale>(() => (document.documentElement.lang === 'en' ? 'en' : 'id'))
  function select(value: Locale) {
    setLocale(value)
    document.documentElement.lang = value
    try {
      localStorage.setItem('pichy.locale', value)
    } catch {
      /* Storage is optional. */
    }
  }
  return (
    <LocaleContext value={locale}>
      <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 py-6">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
            <img src="/icon-192.png" width="36" height="36" alt="" />
            Pichy Starter
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border bg-card p-1">
              {(['id', 'en'] as const).map((value) => (
                <button
                  type="button"
                  key={value}
                  lang={value}
                  aria-label={value === 'id' ? 'Bahasa Indonesia' : 'English'}
                  aria-pressed={locale === value}
                  onClick={() => select(value)}
                  className="cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-semibold uppercase aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {value}
                </button>
              ))}
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-xl flex-1 pt-6 pb-16">
          {session && (
            <div className="mb-6 flex items-center justify-between gap-4">
              <span className="truncate text-sm text-muted-foreground">{session.user.email}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await authClient.signOut()
                  await router.navigate({ to: '/login' })
                }}
              >
                {locale === 'id' ? 'Keluar' : 'Sign out'}
              </Button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </LocaleContext>
  )
}
