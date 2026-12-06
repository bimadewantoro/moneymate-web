import { auth } from "@/auth";
import Link from "next/link";
import Image from "next/image";
import { CatMascot } from "@/components/mascot/CatMascot";
import {
  Activity,
  ArrowDownLeft,

  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CalendarRange,
  Check,
  ChevronRight,
  CircleDollarSign,

  Command,
  FileSpreadsheet,
  FileText,

  KeyRound,

  LockKeyhole,
  MessageCircle,
  Moon,
  PiggyBank,
  Repeat2,
  ScanLine,
  Search,

  SlidersHorizontal,

  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";


const OVERVIEW_FEATURES = [
  {
    icon: BarChart3,
    title: "A dashboard with the useful context",
    description: "Review account balances, recent activity, income and expense trends, spending by category, and net-worth history.",
  },
  {
    icon: PiggyBank,
    title: "Monthly category budgets",
    description: "Set category limits and see progress, remaining amounts, and categories that are getting close to their budget.",
  },
  {
    icon: CalendarDays,
    title: "Daily spending calendar",
    description: "See how spending varies by day, inspect daily totals, and browse earlier months on the dashboard or in Insights.",
  },
  {
    icon: CircleDollarSign,
    title: "A budget-aware daily estimate",
    description: "The dashboard combines remaining budget and your recent average spending into a practical safe-to-spend estimate.",
  },
];

const PLANNING_FEATURES = [
  {
    icon: Target,
    title: "Savings goals",
    description: "Set an amount and target date, add funds as you go, and keep progress visible.",
  },
  {
    icon: Repeat2,
    title: "Recurring transactions and bills",
    description: "Set daily, weekly, monthly, or yearly schedules. Choose manual posting or auto-post, and pause or resume a schedule whenever plans change.",
  },
  {
    icon: CalendarRange,
    title: "Upcoming schedule view",
    description: "Keep upcoming recurring items close to your recent activity on the dashboard.",
  },
];

const PERSONAL_FEATURES = [
  {
    icon: SlidersHorizontal,
    title: "A dashboard you can arrange",
    description: "Hide or reorder dashboard sections; your layout is saved to your account.",
  },
  {
    icon: Activity,
    title: "Activity, streaks, and achievements",
    description: "See your recent logging activity, XP, levels, and earned badges as you build a routine.",
  },
  {
    icon: Moon,
    title: "Light, dark, or system appearance",
    description: "Choose the theme that feels right, or follow your device setting.",
  },
  {
    icon: Command,
    title: "Quick jump and transaction search",
    description: "Use Ctrl/⌘ K to jump to a page, open quick actions, or search your transaction descriptions.",
  },
];

export default async function Home() {
  const session = await auth();
  const startHref = session ? "/dashboard" : "/signin";

  return (
    <main className="marketing-page min-h-screen overflow-hidden">
      <nav aria-label="Main navigation" className="relative z-20 border-b border-border bg-background px-5">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4">
          <Link aria-label="MoneyMate home" className="inline-flex items-center gap-2.5 rounded-xl" href="/">
            <Image alt="" className="h-10 w-10 rounded-xl object-contain" height={40} priority src="/moneymate-logo.png" width={40} />
            <span className="font-display text-xl font-bold tracking-tight text-foreground">MoneyMate</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-5">
            <Link className="hidden text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:inline-flex" href="#features">Features</Link>
            <Link className="hidden text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:inline-flex" href="#ai-tools">AI &amp; integrations</Link>
            <Link className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2" href={session ? "/dashboard" : "/signin"}>
              {session ? "Open dashboard" : "Sign in"}
            </Link>
          </div>
        </div>
      </nav>

      <section className="mesh-gradient relative isolate overflow-hidden px-5 pb-16 pt-12 sm:pb-24 sm:pt-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-mint/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[4.25rem]">
              See where your money goes. Decide where it goes next.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              MoneyMate brings your accounts, transactions, budgets, and goals into one personal finance workspace—with clear tools for the everyday decisions.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift" href={startHref}>
                {session ? "Go to your dashboard" : "Get started with Google"}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface/80 px-6 text-sm font-semibold text-foreground transition-colors hover:bg-surface" href="#features">
                Explore the features <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-5 max-w-lg text-xs leading-5 text-muted-foreground">
              Transactions are entered by you or imported from files. MoneyMate does not connect to live bank feeds.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div aria-hidden="true" className="absolute -inset-5 rounded-4xl bg-lavender/25 blur-2xl" />
            <div className="animate-float relative rounded-3xl border border-border bg-surface p-4 shadow-lift sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <Image alt="" className="h-9 w-9 rounded-xl" height={36} src="/moneymate-logo.png" width={36} />
                  <div>
                    <p className="text-sm font-bold text-foreground">Your money overview</p>
                    <p className="text-xs text-muted-foreground">A look inside MoneyMate</p>
                  </div>
                </div>
                <span className="rounded-lg bg-accent/45 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-foreground">Illustrative · sample data</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-surface-2 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><ArrowUpRight aria-hidden="true" className="h-4 w-4 text-income" />Money in</div>
                  <p className="mt-2 font-display text-xl font-bold tabular-nums text-foreground">Rp 8.200.000</p>
                </div>
                <div className="rounded-xl bg-surface-2 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><ArrowDownLeft aria-hidden="true" className="h-4 w-4 text-expense" />Money out</div>
                  <p className="mt-2 font-display text-xl font-bold tabular-nums text-foreground">Rp 3.150.000</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-border p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-foreground">Recent activity</h2>
                  <span className="text-[10px] font-medium text-muted-foreground">Sample entries</span>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: ArrowUpRight, label: "Salary", detail: "Income · Main pocket", amount: "+ Rp 8.200.000", positive: true },
                    { icon: ArrowDownLeft, label: "Groceries", detail: "Food · Everyday pocket", amount: "− Rp 450.000", positive: false },
                    { icon: ArrowUpRight, label: "Freelance", detail: "Income · Main pocket", amount: "+ Rp 1.500.000", positive: true },
                  ].map((entry) => (
                    <div className="flex items-center justify-between gap-3" key={entry.label}>
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${entry.positive ? "bg-mint/55 text-income" : "bg-coral/15 text-expense"}`}><entry.icon aria-hidden="true" className="h-4 w-4" /></span>
                        <div className="min-w-0"><p className="truncate text-xs font-semibold text-foreground">{entry.label}</p><p className="truncate text-[10px] text-muted-foreground">{entry.detail}</p></div>
                      </div>
                      <span className={`shrink-0 text-xs font-bold tabular-nums ${entry.positive ? "text-income" : "text-foreground"}`}>{entry.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Check aria-hidden="true" className="h-4 w-4 text-brand" />Budgets, goals, and daily spending views live alongside your activity.</div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="features-title" className="px-5 py-16 sm:py-24" id="features">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl" id="features-title">The everyday money tools are already here.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">From recording a quick purchase to reviewing a month, these are the features you can use inside MoneyMate today.</p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <article className="relative overflow-hidden rounded-2xl bg-[#1b2d4a] p-6 text-white sm:p-8 lg:col-span-5">
              <div aria-hidden="true" className="absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-brand-2/25 blur-2xl" />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"><Wallet aria-hidden="true" className="h-5 w-5" /></div>
                <h3 className="mt-6 font-display text-2xl font-bold leading-tight">Keep the full picture in one place.</h3>
                <p className="mt-3 max-w-md text-sm leading-6 text-white/75">Separate pockets help you organize account balances; one transaction history connects the activity across them.</p>
                <ul className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
                  <li className="flex gap-3"><Check aria-hidden="true" className="h-4 w-4 shrink-0 text-mint" /> Bank, cash, e-wallet, investment, credit-card, and other pockets</li>
                  <li className="flex gap-3"><Check aria-hidden="true" className="h-4 w-4 shrink-0 text-mint" /> Income, expenses, transfers, categories, notes, and tags</li>
                  <li className="flex gap-3"><Check aria-hidden="true" className="h-4 w-4 shrink-0 text-mint" /> Search, filters, sorting, bulk actions, and CSV export</li>
                </ul>
              </div>
            </article>

            <div className="surface-card divide-y divide-border p-5 sm:p-7 lg:col-span-7">
              <h3 className="font-display text-xl font-bold text-foreground">Make the history easier to read.</h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Add money manually, then filter the record to find what you need. Transaction search covers descriptions; filters include date range, type, pocket, and category.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-surface-2 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-foreground"><Search aria-hidden="true" className="h-4 w-4 text-brand" />Find an entry</div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">Search and sort the transaction list, then edit a record or select several to update categories or delete.</p>
                </div>
                <div className="rounded-xl bg-surface-2 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-foreground"><FileSpreadsheet aria-hidden="true" className="h-4 w-4 text-brand" />Take your data with you</div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">Export your recorded transactions as CSV from your profile.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <article className="surface-card p-6 sm:p-7 lg:col-span-7">
              <div className="grid gap-6 sm:grid-cols-[0.8fr_1.2fr] sm:items-start">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/45 text-foreground"><TrendingUp aria-hidden="true" className="h-5 w-5" /></div>
                  <h3 className="mt-5 font-display text-xl font-bold text-foreground">A dashboard you can shape.</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">See balances, net-worth history, recent activity, spending trends, categories, budgets, and upcoming scheduled items. Rearrange or hide dashboard groups and keep your layout.</p>
                </div>
                <ul className="space-y-3 sm:border-l sm:border-border sm:pl-6">
                  {OVERVIEW_FEATURES.map(({ icon: Icon, title, description }) => (
                    <li className="flex gap-3" key={title}>
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-brand"><Icon aria-hidden="true" className="h-4 w-4" /></span>
                      <div><p className="text-sm font-bold text-foreground">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p></div>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <article className="rounded-2xl border border-border bg-surface-2/70 p-6 sm:p-7 lg:col-span-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/50 text-foreground"><Target aria-hidden="true" className="h-5 w-5" /></div>
              <h3 className="mt-5 font-display text-xl font-bold text-foreground">Give the next month some shape.</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Set budgets and goals, then keep recurring income and bills visible alongside the rest of your money activity.</p>
              <ul className="mt-5 space-y-4">
                {PLANNING_FEATURES.map(({ icon: Icon, title, description }) => (
                  <li className="flex gap-3 border-t border-border pt-4" key={title}>
                    <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <div><p className="text-sm font-bold text-foreground">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p></div>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="ai-tools-title" className="border-y border-border bg-surface-2/60 px-5 py-16 sm:py-24" id="ai-tools">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl" id="ai-tools-title">Optional AI, for the steps it can help with.</h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">AI tools are optional and need a Google AI key to be configured. You review imported details before they become transactions.</p>
            </div>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">When Google AI is enabled for Insights, relevant transaction descriptions and spending summaries may be sent to Google to produce a recap or answer. The local recap remains available without that connection.</p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-2">
            <article className="surface-card p-6 sm:p-7">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mint/60 text-income"><ScanLine aria-hidden="true" className="h-5 w-5" /></span><h3 className="font-display text-xl font-bold text-foreground">Scan a receipt image</h3></div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">The scanner can suggest merchant, amount, date, and category from an image, then prefill the transaction form for you to check and save.</p>
              <p className="mt-4 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Requires a configured Google AI key. Receipt images are processed for scanning and aren’t stored as attachments.</p>
            </article>
            <article className="surface-card p-6 sm:p-7">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lavender/50 text-foreground"><FileText aria-hidden="true" className="h-5 w-5" /></span><h3 className="font-display text-xl font-bold text-foreground">Import a statement</h3></div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">Analyze a PDF or a set of statement images, review the extracted rows and account choices, deselect anything you don’t want, and check duplicates before importing.</p>
              <p className="mt-4 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Requires a configured Google AI key. File size and image-count limits apply.</p>
            </article>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-[1.15fr_0.85fr]">
            <article className="rounded-2xl bg-[#1b2d4a] p-6 text-white sm:p-7">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><MessageCircle aria-hidden="true" className="h-5 w-5 text-mint" /></span><h3 className="font-display text-xl font-bold">Insights and Ask MoneyMate</h3></div>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80">Review spending by category and description, compare this month with last month, and get a local recap based on recorded totals. With Google AI configured, you can refresh an AI recap and ask questions about the data supplied to it.</p>
              <p className="mt-4 text-xs leading-5 text-white/65">AI can make mistakes; the feature is a reflection tool, not financial advice. The AI connection is optional.</p>
            </article>
            <article className="surface-card p-6 sm:p-7">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/45"><KeyRound aria-hidden="true" className="h-5 w-5" /></span><h3 className="font-display text-xl font-bold text-foreground">MCP tools for your setup</h3></div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">Create a personal API key in Profile and connect an MCP-compatible client to the MoneyMate tools for your own account. You choose whether to set up an external connection.</p>
              <Link className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand underline-offset-4 hover:underline" href={startHref}>See API key settings <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="personal-title" className="px-5 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="max-w-lg">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl" id="personal-title">A routine that fits the way you work.</h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">Beyond the ledger, MoneyMate includes a few ways to make the workspace easier to return to and manage.</p>
            <div className="mt-7 flex items-center gap-4 rounded-2xl bg-accent/30 p-4">
              <CatMascot size={68} mood="happy" />
              <div><p className="font-display font-bold text-foreground">Meet Mochi</p><p className="mt-1 text-xs leading-5 text-muted-foreground">A friendly companion in the product—not a financial adviser.</p></div>
            </div>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {PERSONAL_FEATURES.map(({ icon: Icon, title, description }) => (
              <article className="flex gap-4 py-5" key={title}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand"><Icon aria-hidden="true" className="h-5 w-5" /></span>
                <div><h3 className="font-semibold text-foreground">{title}</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p></div>
              </article>
            ))}
            <article className="flex gap-4 py-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand"><LockKeyhole aria-hidden="true" className="h-5 w-5" /></span>
              <div><h3 className="font-semibold text-foreground">Google sign-in and an optional PIN lock</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">Sign in with Google. You can also enable a six-digit convenience lock that engages after inactivity on the device; it is not a replacement for account security.</p></div>
            </article>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:pb-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-2xl bg-brand p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold leading-tight sm:text-3xl">Start with one pocket. Build the picture as you go.</h2>
            <p className="mt-3 text-sm leading-6 text-white/80">Set up your first account, choose categories, and begin recording the money moments you want to understand.</p>
          </div>
          <Link className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-brand transition-transform hover:-translate-y-0.5" href={startHref}>
            {session ? "Open MoneyMate" : "Continue with Google"}<ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border px-5 py-7">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Link aria-label="MoneyMate home" className="inline-flex items-center gap-2 font-semibold text-foreground" href="/">
            <Image alt="" className="h-7 w-7 rounded-lg" height={28} src="/moneymate-logo.png" width={28} />MoneyMate
          </Link>
          <p>Open-source personal finance tracking. No live bank-feed connection; add or import the transactions you choose.</p>
        </div>
      </footer>
    </main>
  );
}
