import { signIn } from "@/auth";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, Target, Wallet } from "lucide-react";
import { CatMascot } from "@/components/mascot/CatMascot";

const SIGN_IN_HIGHLIGHTS = [
  { icon: Wallet, title: "Keep your accounts and activity together" },
  { icon: BarChart3, title: "Review budgets, trends, and spending" },
  { icon: Target, title: "Keep savings goals in sight" },
];

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

export default function SignInPage() {
  return (
    <main className="signin-page min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-2">
        <aside className="balance-hero relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-mint/15 blur-3xl" />
          <Link className="relative inline-flex w-fit items-center gap-3 rounded-xl" href="/">
            <Image alt="" className="h-11 w-11 rounded-xl object-contain" height={44} priority src="/moneymate-logo.png" width={44} />
            <span className="font-display text-2xl font-bold tracking-tight">MoneyMate</span>
          </Link>

          <div className="relative my-12 max-w-xl">
            <h2 className="font-display text-4xl font-bold leading-tight tracking-tight xl:text-5xl">Make the money picture clearer, one step at a time.</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/80">A personal finance workspace for the transactions you record, the plans you set, and the patterns you want to understand.</p>
            <ul className="mt-8 space-y-4">
              {SIGN_IN_HIGHLIGHTS.map(({ icon: Icon, title }) => (
                <li className="flex items-center gap-3 text-sm font-semibold text-white/90" key={title}>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10"><Icon aria-hidden="true" className="h-4 w-4" /></span>
                  {title}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4">
              <CatMascot mood="happy" size={72} />
              <div><p className="font-display font-bold">Mochi says hello.</p><p className="mt-1 text-sm leading-5 text-white/75">A friendly companion in your money routine. No judgment, just a little encouragement.</p></div>
            </div>
          </div>

          <p className="relative text-xs text-white/65">MoneyMate · Open-source personal finance tracking</p>
        </aside>

        <section className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="mb-8 lg:hidden">
            <Link aria-label="MoneyMate home" className="inline-flex items-center gap-3 rounded-xl" href="/">
              <Image alt="" className="h-11 w-11 rounded-xl object-contain" height={44} priority src="/moneymate-logo.png" width={44} />
              <span className="font-display text-2xl font-bold tracking-tight text-foreground">MoneyMate</span>
            </Link>
          </div>

          <div className="surface-card w-full max-w-md p-6 sm:p-8">
            <div className="mb-8">
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">Welcome back.</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to continue to your accounts, activity, and plans.</p>
            </div>

            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo: "/dashboard" });
              }}
            >
              <button className="group inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift" type="submit">
                <GoogleMark />
                Continue with Google
                <ArrowUpRight aria-hidden="true" className="ml-auto h-4 w-4 opacity-65 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </form>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-surface-2 p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface text-brand"><ArrowRight aria-hidden="true" className="h-4 w-4" /></span>
              <p className="text-xs leading-5 text-muted-foreground">Google handles sign-in. MoneyMate never asks you to enter your Google password on this page.</p>
            </div>
          </div>

          <div className="mt-6 flex w-full max-w-md items-center justify-between gap-4 text-sm">
            <Link className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 font-semibold text-muted-foreground transition-colors hover:text-foreground" href="/">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />Back to MoneyMate
            </Link>
            <Link className="font-semibold text-brand underline-offset-4 hover:underline" href="/#features">Explore features</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
