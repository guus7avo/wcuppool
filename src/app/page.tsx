export default function Home() {
  return (
    <div className="min-h-full bg-emerald-950 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-lg font-bold text-emerald-950">
            W
          </span>
          <span className="text-xl font-bold tracking-tight">WCupBet</span>
        </div>
        <nav className="hidden items-center gap-8 text-sm text-emerald-200 sm:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
        </nav>
        <a
          href="#get-started"
          className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-amber-300"
        >
          Get started
        </a>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 text-center sm:pt-24">
          <p className="mb-4 inline-block rounded-full border border-emerald-700 bg-emerald-900/50 px-4 py-1 text-sm text-emerald-200">
            FIFA World Cup 2026
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Predict every match.
            <span className="block text-amber-400">Own the bragging rights.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-emerald-200">
            Pick scores, compete with friends, and climb the leaderboard through
            every group stage game and knockout round.
          </p>
          <div
            id="get-started"
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href="#"
              className="w-full rounded-full bg-amber-400 px-8 py-3 text-center font-semibold text-emerald-950 transition hover:bg-amber-300 sm:w-auto"
            >
              Start predicting
            </a>
            <a
              href="#how-it-works"
              className="w-full rounded-full border border-emerald-600 px-8 py-3 text-center font-semibold text-white transition hover:border-emerald-400 hover:bg-emerald-900/50 sm:w-auto"
            >
              See how it works
            </a>
          </div>
        </section>

        <section
          id="features"
          className="border-t border-emerald-800 bg-emerald-900/30 py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              Everything you need for match day
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              <article className="rounded-2xl border border-emerald-800 bg-emerald-950/60 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-2xl">
                  ⚽
                </div>
                <h3 className="text-lg font-semibold">Score predictions</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-200">
                  Submit your picks before kickoff for every group and knockout
                  match.
                </p>
              </article>
              <article className="rounded-2xl border border-emerald-800 bg-emerald-950/60 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-2xl">
                  👥
                </div>
                <h3 className="text-lg font-semibold">Private leagues</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-200">
                  Invite friends, family, or coworkers and compete in your own
                  mini-tournament.
                </p>
              </article>
              <article className="rounded-2xl border border-emerald-800 bg-emerald-950/60 p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-2xl">
                  🏆
                </div>
                <h3 className="text-lg font-semibold">Live standings</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-200">
                  Earn points for exact scores and correct outcomes. Watch the
                  table update in real time.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              How it works
            </h2>
            <ol className="mx-auto mt-12 grid max-w-2xl gap-8 sm:grid-cols-3 sm:max-w-none">
              {[
                { step: "1", title: "Create your account", desc: "Sign up in seconds." },
                { step: "2", title: "Join a league", desc: "Use a code or start your own." },
                { step: "3", title: "Pick & compete", desc: "Submit predictions and track your rank." },
              ].map((item) => (
                <li key={item.step} className="text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-emerald-950">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-emerald-200">{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="border-t border-emerald-800 py-8 text-center text-sm text-emerald-400">
        <p>WCupBet — World Cup predictions, made simple.</p>
      </footer>
    </div>
  );
}
