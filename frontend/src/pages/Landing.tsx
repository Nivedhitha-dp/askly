import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Nav from "../components/Nav";

const sampleQuestions = [
  "What does the churn clause mean in the vendor contract?",
  "How many orders did we ship last week?",
  "What's the profit trend over the last quarter?",
  "What other approaches does the strategy doc suggest for onboarding?",
];

const features = [
  {
    title: "Document Q&A",
    description:
      "Upload PDFs or Word docs. Ask what a clause means, what alternatives are discussed, or get a summary — with the source cited.",
    accent: "brand" as const,
  },
  {
    title: "Real spreadsheet answers",
    description:
      "Excel or CSV. Askly writes and runs the actual pandas query behind every number — counts, sums, and trends are computed, never guessed.",
    accent: "gold" as const,
  },
  {
    title: "Open-ended insights",
    description:
      "Ask \"how's the business doing\" and Askly explores the data itself — grouping, comparing, and surfacing what's worth knowing before it answers.",
    accent: "brand" as const,
  },
];

const steps = [
  {
    n: "01",
    title: "Bring your sources",
    body: "Drag in a PDF or a spreadsheet. Askly indexes text for search and loads spreadsheets as real, queryable data.",
  },
  {
    n: "02",
    title: "Ask like you would a colleague",
    body: "Plain language, no formulas. \"What does this mean\", \"how many\", \"what's the trend\" — Askly figures out which source and which tool to use.",
  },
  {
    n: "03",
    title: "Get a grounded answer",
    body: "Document answers come with the source passage. Number answers come from code that actually ran against your data — not a guess.",
  },
];

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center rounded-full border border-border-soft bg-surface px-3 py-1 text-xs font-medium text-ink-muted">
                Documents + spreadsheets, one assistant
              </span>
              <h1 className="mt-6 font-display text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Ask your documents{" "}
                <span className="text-brand">and</span> your data anything.
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-muted">
                Askly reads your PDFs, contracts, and reports — and actually
                computes answers from your spreadsheets. No formulas, no
                digging. Just ask.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/app"
                  className="rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
                >
                  Launch Askly — it's free to try
                </Link>
                <Link
                  to="/product"
                  className="text-sm font-semibold text-ink transition hover:text-brand"
                >
                  See how it works →
                </Link>
              </div>
            </div>

            {/* Stylized chat mock */}
            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-brand-soft/60 blur-2xl" />
              <div className="rounded-2xl border border-border-soft bg-surface p-5 shadow-xl shadow-ink/5">
                <div className="mb-4 flex items-center gap-2 border-b border-border-soft pb-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-soft" />
                  <span className="ml-2 text-xs font-medium text-ink-muted">
                    Q4_orders.xlsx · vendor_contract.pdf
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-ink px-4 py-2.5 text-sm text-white">
                    How many orders shipped late in Q4, and what's the
                    termination clause say about it?
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-border-soft bg-paper px-4 py-3 text-sm leading-relaxed">
                    <span className="font-semibold">14 orders</span> shipped
                    after their promised date (
                    <span className="font-mono text-xs text-ink-muted">
                      df[df.shipped_late].shape[0]
                    </span>
                    ). The contract's termination clause allows cancellation
                    after 3 consecutive late shipments in a 30-day window
                    <span className="text-ink-muted"> — vendor_contract.pdf, §4.2</span>.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sample questions strip */}
        <section className="border-y border-border-soft bg-surface/60 py-10">
          <div className="mx-auto max-w-6xl px-6">
            <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Things people actually ask it
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {sampleQuestions.map((q) => (
                <span
                  key={q}
                  className="rounded-full border border-border-soft bg-paper px-4 py-2 text-sm text-ink-muted"
                >
                  "{q}"
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="mb-14 max-w-2xl">
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
              One assistant for reading and for math.
            </h2>
            <p className="mt-4 text-ink-muted">
              Most tools are good at one or the other. Askly routes each
              question to the right tool automatically.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-border-soft bg-surface p-7 transition hover:border-ink/20"
              >
                <div
                  className={`mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold ${
                    f.accent === "brand"
                      ? "bg-brand-soft text-brand"
                      : "bg-gold-soft text-gold"
                  }`}
                >
                  ●
                </div>
                <h3 className="font-display text-xl font-medium">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="bg-ink py-24 text-paper">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
              How it works
            </h2>
            <div className="mt-12 grid gap-10 sm:grid-cols-3">
              {steps.map((s) => (
                <div key={s.n}>
                  <div className="font-display text-sm text-brand">{s.n}</div>
                  <h3 className="mt-3 font-display text-xl font-medium">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-paper/70">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-6 py-24 text-center">
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
            Stop digging. Start asking.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-ink-muted">
            No account required to try it — upload a file and ask your first
            question in under a minute.
          </p>
          <Link
            to="/app"
            className="mt-8 inline-block rounded-full bg-brand px-8 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            Launch Askly
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
