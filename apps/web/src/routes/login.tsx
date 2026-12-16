import { useMutation, useQuery } from '@tanstack/react-query'
import { createRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { LoginScene } from '@/components/login-scene'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth'
import { useCopy } from '@/lib/locale'
import { orpc } from '@/lib/orpc'
import { rootRoute } from './root'

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: async () => {
    const { data } = await authClient.getSession()
    if (data) throw redirect({ to: '/' })
  },
  component: LoginPage,
})

const socialProviders = ['google', 'github'] as const
const providerLabels = { google: 'Google', github: 'GitHub' } as const

function LoginPage() {
  const t = useCopy()
  const [email, setEmail] = useState('')
  const providers = useQuery(orpc.authProviders.queryOptions())
  const useHub = providers.data?.includes('altivola') ?? false
  const emailEnabled = !useHub && (providers.data?.includes('email') ?? false)
  const oauthProviders = socialProviders.filter((provider) => useHub || providers.data?.includes(provider))

  const magicLink = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signIn.magicLink({ email, callbackURL: '/' })
      if (error) throw new Error(error.message ?? 'Could not send the link')
    },
  })

  const oauth = useMutation({
    mutationFn: async (provider: keyof typeof providerLabels) => {
      const { data, error } = await authClient.signIn.social({
        provider: useHub ? 'altivola' : provider,
        callbackURL: '/',
        errorCallbackURL: '/login',
        disableRedirect: useHub,
      })
      if (error) throw new Error(error.message ?? 'Could not start sign in')
      if (useHub) {
        if (!data?.url) throw new Error('Could not start sign in')
        const authorize = new URL(data.url)
        authorize.searchParams.set('altivola_provider', provider)
        window.location.assign(authorize)
      }
    },
  })
  const callbackFailed = new URLSearchParams(window.location.search).has('error')

  return (
    <>
      <LoginScene />
      <Card className="mx-auto mt-16 max-w-sm">
        <CardHeader className="text-center">
          <img className="mx-auto -mt-28 mb-2 h-32" src="/maskot-melambai.webp" alt="" />
          <CardTitle className="text-3xl">{t('Masuk', 'Sign in')}</CardTitle>
          <CardDescription>
            {providers.isPending
              ? t('Sebentar...', 'Just a moment...')
              : emailEnabled
                ? t(
                    'Link masuk dikirim lewat email. Gak perlu kata sandi.',
                    'Get a sign-in link by email. No password needed.',
                  )
                : t('Pilih akun buat lanjut.', 'Choose an account to continue.')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!emailEnabled ? null : magicLink.isSuccess ? (
            <p className="text-sm">
              {t('Cek link masuk di', 'Check your inbox at')} <strong>{email}</strong>.
              {import.meta.env.DEV && (
                <>
                  {' '}
                  {t('Buat tes lokal, buka', 'Locally, open')}{' '}
                  <a className="underline" href="http://localhost:8025" target="_blank" rel="noreferrer">
                    Mailpit
                  </a>
                  .
                </>
              )}
            </p>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault()
                magicLink.mutate()
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              {magicLink.error && (
                <p className="text-sm text-destructive">
                  {t('Link gagal dikirim. Coba lagi ya.', 'Could not send your link. Please try again.')}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={magicLink.isPending}>
                {magicLink.isPending ? t('Mengirim...', 'Sending...') : t('Kirim link masuk', 'Email me a link')}
              </Button>
            </form>
          )}

          {(oauth.error || callbackFailed) && (
            <p role="alert" className="text-sm text-destructive">
              {t('Gagal masuk. Coba lagi ya.', 'Sign in could not be completed. Please try again.')}
            </p>
          )}
          {providers.isError && (
            <p role="alert">
              {t('Gagal memuat pilihan masuk.', 'Could not load sign-in options.')}{' '}
              <button className="underline" type="button" onClick={() => providers.refetch()}>
                {t('Coba lagi', 'Retry')}
              </button>
            </p>
          )}
          {oauthProviders.map((provider) => (
            <Button
              key={provider}
              variant="outline"
              className="w-full"
              disabled={oauth.isPending}
              onClick={() => oauth.mutate(provider)}
            >
              {t('Lanjut dengan', 'Continue with')} {providerLabels[provider]}
            </Button>
          ))}
        </CardContent>
      </Card>
    </>
  )
}
