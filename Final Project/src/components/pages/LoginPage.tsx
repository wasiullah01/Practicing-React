import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../ui'

const schema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})
type FormValues = z.infer<typeof schema>

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true)
    try {
      const user = await signIn(values.email, values.password)
      toast.success(`Welcome back, ${user.name}.`)
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="blue-theme login-screen grid min-h-screen lg:grid-cols-[1fr_0.95fr]">
      <section className="login-hero relative hidden overflow-hidden bg-[#123b72] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -left-36 -top-32 h-[540px] w-[540px] rounded-full border border-white/10" />
        <div className="absolute -left-16 -top-12 h-[390px] w-[390px] rounded-full border border-white/10" />
        <div className="absolute -bottom-52 -right-32 h-[620px] w-[620px] rounded-full bg-blue-300/20 blur-2xl" />
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-black text-blue-700">n.</span>
          <span className="text-lg font-bold tracking-tight">northstar</span>
        </div>
        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-blue-100"><Sparkles size={14} /> PEOPLE OPERATIONS / 01</div>
          <h1 className="text-5xl font-semibold leading-[1.13] tracking-[-0.04em] xl:text-6xl">Build a better <span className="text-blue-200">workplace.</span></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-blue-100/80">The people, teams, and time away your organization runs on — in one clear view.</p>
        </div>
        <div className="relative z-10 flex items-center justify-between text-xs text-indigo-100/50"><span>© 2026 Northstar, Inc.</span><span>Made for people, by people.</span></div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[410px]">
          <div className="mb-12 flex items-center gap-3 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-black text-white">n.</span>
            <span className="text-base font-bold tracking-tight text-slate-900">northstar</span>
          </div>
          <p className="text-sm font-semibold text-indigo-600">PEOPLE OPERATIONS / SIGN IN</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Sign in to your account</h2>
          <p className="mt-2 text-sm text-slate-500">Your people are doing great things. Let’s keep it that way.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">Work email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input id="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} {...register('email')} className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
              </div>
              {errors.email && <p className="mt-1 text-xs text-rose-600" role="alert">{errors.email.message}</p>}
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between"><label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</label><span className="text-[11px] font-medium text-indigo-600">Demo access</span></div>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" {...register('password')} className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-11 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-600" role="alert">{errors.password.message}</p>}
            </div>
            <Button type="submit" disabled={submitting} className="mt-2 w-full">
              {submitting ? 'Signing in…' : 'Sign in'} {!submitting && <ArrowRight size={16} />}
            </Button>
          </form>

          <div className="mt-6 space-y-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3.5">
            <div><p className="text-[11px] font-semibold text-indigo-900">HR demo</p><p className="mt-1 text-xs text-indigo-800/75">admin@northstar.io <span className="mx-1.5 text-indigo-300">·</span> northstar</p></div>
            <div><p className="text-[11px] font-semibold text-indigo-900">HR assistant demo</p><p className="mt-1 text-xs text-indigo-800/75">hr.assistant@northstar.io <span className="mx-1.5 text-indigo-300">·</span> northstar</p></div>
            <div><p className="text-[11px] font-semibold text-indigo-900">Employee demo</p><p className="mt-1 text-xs text-indigo-800/75">olivia.rhye@northstar.io <span className="mx-1.5 text-indigo-300">·</span> northstar</p></div>
          </div>
          <p className="mt-8 text-center text-[11px] text-slate-400">Any existing employee email can sign in with the employee demo password. This demo stores records in your browser only.</p>
        </div>
      </section>
    </main>
  )
}
