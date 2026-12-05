import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Privacy Policy | TypeRush",
  description:
    "How TypeRush collects, uses and protects your information when you practise typing with us.",
};

/* ---- Edit these before publishing ---- */
const CONTACT_EMAIL = "your-email@example.com";
const LAST_UPDATED = "December 6, 2026";
const SITE_NAME = "TypeRush";
/* -------------------------------------- */

const SECTIONS = [
  { id: "overview", title: "Overview" },
  { id: "collect", title: "What we collect" },
  { id: "use", title: "How we use it" },
  { id: "cookies", title: "Cookies" },
  { id: "third-parties", title: "Third-party services" },
  { id: "sharing", title: "Sharing" },
  { id: "retention", title: "Retention" },
  { id: "security", title: "Security" },
  { id: "rights", title: "Your rights" },
  { id: "children", title: "Children" },
  { id: "transfers", title: "International transfers" },
  { id: "changes", title: "Changes" },
  { id: "contact", title: "Contact" },
];

/* ---------------- Small building blocks ---------------- */

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-gray-500/20 pt-10">
      <h2 className="flex items-baseline gap-3 text-xl font-bold text-gray-100 sm:text-2xl">
        <span className="text-sm font-bold tabular-nums text-amber-600">
          {String(index + 1).padStart(2, "0")}
        </span>
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-gray-400">
        {children}
      </div>
    </section>
  );
}

function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span
            aria-hidden="true"
            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600"
          />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DataCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-gray-500/30 bg-gray-900/40 p-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">{children}</p>
    </div>
  );
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-gray-200">{children}</strong>;
}

/* ---------------- Page ---------------- */

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-gray-800 px-4 pb-24 pt-24 font-jetbrains text-gray-300 sm:px-8">
      <article className="mx-auto w-full min-w-0 max-w-3xl">
        {/* Heading */}
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-600">
            {"{ legal }"}
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight text-amber-600 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs text-gray-500">
            Last updated: {LAST_UPDATED}
          </p>
          <p className="mt-6 text-sm leading-relaxed text-gray-400">
            Your privacy matters to us. This policy explains what {SITE_NAME}{" "}
            collects when you use the site, why we collect it, and the choices
            you have. We keep it short and we only collect what we need to run a
            typing practice app.
          </p>
        </header>

        {/* Table of contents */}
        <nav
          aria-label="Contents"
          className="mt-8 rounded-md border-2 border-gray-500/30 bg-gray-900/40 p-5"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Contents
          </p>
          <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="group flex gap-2 text-gray-400 transition-colors duration-300 hover:text-amber-500"
                >
                  <span className="tabular-nums text-gray-600 group-hover:text-amber-600">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-10">
          <Section id="overview" index={0} title="Overview">
            <p>
              {SITE_NAME} is a typing practice website. You can try the typing
              test without an account. If you create an account, we store your
              details and your results so you can track your speed and accuracy
              over time.
            </p>
            <p>
              <Strong>We do not sell your personal information</Strong>, and we
              do not show advertising.
            </p>
          </Section>

          <Section id="collect" index={1} title="What we collect">
            <div className="grid gap-3 sm:grid-cols-2">
              <DataCard title="Account details">
                Your username and email address. Your password is stored only as
                a salted bcrypt hash, never in plain text. We also keep your
                account role, whether your email is verified, and an optional
                profile picture link.
              </DataCard>
              <DataCard title="Typing activity">
                Results of your tests, such as words per minute, accuracy and
                errors, along with test settings like duration, mode and
                language.
              </DataCard>
              <DataCard title="Verification codes">
                When you verify your email we generate a 6-digit code. We store
                only a hash of it, with its expiry time and the number of
                attempts. Codes are valid for 10 minutes.
              </DataCard>
              <DataCard title="Technical data">
                Your IP address, browser and device information, and timestamps.
                We use these to keep the service secure, stop abuse, and fix
                problems.
              </DataCard>
            </div>
            <p>
              We do not ask for payment details, your phone number, or your
              precise location.
            </p>
          </Section>

          <Section id="use" index={2} title="How we use it">
            <Bullets
              items={[
                "Create and secure your account, and keep you logged in.",
                "Verify that your email address belongs to you.",
                "Save your results and show you your progress and stats.",
                "Protect the site from bots, spam and brute-force attacks.",
                "Send transactional emails, such as your verification code. We do not send marketing email.",
                "Understand which pages are used so we can improve the site.",
              ]}
            />
          </Section>

          <Section id="cookies" index={3} title="Cookies">
            <p>
              We use a small number of cookies that are needed for the site to
              work. We do not use advertising or cross-site tracking cookies.
            </p>
            <Bullets
              items={[
                <>
                  <Strong>access_token</Strong>: keeps you logged in. It is
                  HttpOnly (JavaScript cannot read it) and expires after 15
                  minutes.
                </>,
                <>
                  <Strong>refresh_token</Strong>: lets us renew your session
                  without asking you to log in again. It is HttpOnly and expires
                  after 7 days. Logging out clears both cookies and invalidates
                  your old sessions.
                </>,
              ]}
            />
            <p>
              Our bot check (Cloudflare Turnstile) may also set its own
              storage or cookies to do its job. Our analytics are designed not
              to use cookies.
            </p>
          </Section>

          <Section id="third-parties" index={4} title="Third-party services">
            <p>
              We rely on a few providers to run {SITE_NAME}. They process data
              only to provide their service to us.
            </p>
            <Bullets
              items={[
                <>
                  <Strong>Cloudflare Turnstile</Strong> checks that sign-up and
                  login requests come from real people. It may receive your IP
                  address and browser signals. See Cloudflare&apos;s privacy
                  policy for details.
                </>,
                <>
                  <Strong>Vercel</Strong> hosts the website and provides Web
                  Analytics, which measures page views in an aggregated,
                  privacy-friendly way.
                </>,
                <>
                  <Strong>Email delivery provider</Strong> (currently
                  Google&apos;s Gmail SMTP service) sends the verification
                  emails. It receives your email address and the message
                  content.
                </>,
                <>
                  <Strong>Backend and database hosting</Strong> providers store
                  your account data and results on our behalf.
                </>,
              ]}
            />
          </Section>

          <Section id="sharing" index={5} title="Sharing">
            <p>We share your information only:</p>
            <Bullets
              items={[
                "With the service providers listed above, so the site can work.",
                "If the law requires it, or to protect our users, our service, or our rights.",
                "If the site is ever transferred to a new owner, in which case we will tell you first.",
              ]}
            />
            <p>
              We never show your email address or password to other users.
            </p>
          </Section>

          <Section id="retention" index={6} title="Retention">
            <Bullets
              items={[
                "Account details and results are kept until you ask us to delete your account.",
                "Verification codes are deleted once used or replaced by a new code, and are never valid for longer than 10 minutes.",
                "Server and security logs are kept only as long as needed to run and protect the service.",
              ]}
            />
          </Section>

          <Section id="security" index={7} title="Security">
            <p>
              We protect your data with hashed passwords, hashed one-time codes,
              HttpOnly cookies, limits on verification attempts, and encrypted
              connections (HTTPS). No system is perfectly secure, so we cannot
              guarantee absolute security. Please use a strong, unique password
              and never share your verification code with anyone.
            </p>
          </Section>

          <Section id="rights" index={8} title="Your rights">
            <p>
              Depending on where you live (for example under the GDPR in the EU
              and UK, or the CCPA in California), you may have the right to:
            </p>
            <Bullets
              items={[
                "Access the personal information we hold about you.",
                "Correct information that is wrong.",
                "Delete your account and the data linked to it.",
                "Object to or restrict certain processing, and receive a copy of your data.",
              ]}
            />
            <p>
              To use any of these rights, email us at the address below from
              the email on your account. We will reply within a reasonable time,
              normally within 30 days.
            </p>
          </Section>

          <Section id="children" index={9} title="Children">
            <p>
              {SITE_NAME} is not directed at children under 13, and we do not
              knowingly collect their personal information. If you believe a
              child has given us their details, contact us and we will delete
              them.
            </p>
          </Section>

          <Section id="transfers" index={10} title="International transfers">
            <p>
              Our providers may process data in countries other than your own.
              By using {SITE_NAME} you understand that your information may be
              transferred to, and stored in, those countries.
            </p>
          </Section>

          <Section id="changes" index={11} title="Changes">
            <p>
              We may update this policy from time to time. When we do, we will
              change the date at the top of this page. If a change is
              significant, we will also tell you on the site or by email.
            </p>
          </Section>

          <Section id="contact" index={12} title="Contact">
            <p>
              Questions or requests about this policy? Email us at{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all font-semibold text-amber-500 hover:text-amber-400"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </Section>
        </div>

        <p className="mt-12 border-t border-gray-500/20 pt-6 text-xs text-gray-500">
          <Link
            href="/"
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            {"{ "}Back to {SITE_NAME}
            {" }"}
          </Link>
        </p>
      </article>
    </main>
  );
}