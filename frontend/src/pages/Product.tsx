import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Nav from "../components/Nav";

const capabilities = [
  {
    tag: "Documents",
    title: "Search that understands meaning, not just keywords",
    body: "PDFs and Word docs get chunked and embedded the moment you upload them. Ask a question in your own words — Askly retrieves the passages that actually answer it and cites where each one came from.",
    bullets: [
      "PDF, DOCX, TXT, and Markdown supported",
      "Every answer names its source document",
    ],
  },
  {
    tag: "Spreadsheets",
    title: "Numbers you can trust, because they're computed",
    body: "Excel and CSV files are loaded as real, structured data. When you ask a quantitative question, Askly writes and runs the actual query against your rows — it never estimates a count, sum, or trend from memory.",
    bullets: [
      "Multi-sheet Excel workbooks and CSV",
      "Group-bys, trends, comparisons — run on request",
    ],
  },
  {
    tag: "Insights",
    title: "Ask an open question, get more than one number back",
    body: "\"How's the business doing\" isn't a single query — it's an investigation. Askly explores your data with a few passes before it answers: top and bottom performers, trends over time, and anything else worth flagging.",
    bullets: [
      "No need to know what to ask for",
      "Explores before it concludes",
      "Flags what's worth your attention",
    ],
  },
];

const faqs = [
  {
    q: "Where does my data go?",
    a: "Uploaded files are scoped to your session and processed to answer your questions. Nothing is used to train models.",
  },
  {
    q: "What powers the answers?",
    a: "Askly is built on LangChain and LangGraph, orchestrating Claude for reasoning and retrieval, and Voyage AI embeddings for document search.",
  },
  {
    q: "Do I need an account?",
    a: "No sign-up is required — upload a file and start asking questions right away.",
  },
  {
    q: "What file types are supported?",
    a: "PDF, DOCX, TXT, and Markdown for documents; XLSX, XLS, and CSV for spreadsheets.",
  },
];

export default function Product() {
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-6 pb-16 pt-16 text-center sm:pt-24">
          <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Built to answer two very different kinds of questions.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink-muted">
            "What does this mean" and "how many were there" require different
            tools. Askly picks the right one automatically, every time.
          </p>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-24">
          <div className="space-y-6">
            {capabilities.map((c, i) => (
              <div
                key={c.tag}
                className={`grid gap-8 rounded-2xl border border-border-soft bg-surface p-8 sm:grid-cols-5 sm:p-10 ${
                  i % 2 === 1 ? "sm:[&>*:first-child]:order-2" : ""
                }`}
              >
                <div className="sm:col-span-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-brand">
                    {c.tag}
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-medium">
                    {c.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {c.body}
                  </p>
                </div>
                <ul className="sm:col-span-2 space-y-3 self-center">
                  {c.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <span className="text-ink-muted">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-border-soft bg-surface/60 py-20">
          <div className="mx-auto max-w-3xl px-6">
            <h2 className="font-display text-3xl font-medium tracking-tight">
              Questions
            </h2>
            <div className="mt-8 divide-y divide-border-soft">
              {faqs.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                    {f.q}
                    <span className="ml-4 text-ink-muted transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-24 text-center">
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
            Try it on your own documents.
          </h2>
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
