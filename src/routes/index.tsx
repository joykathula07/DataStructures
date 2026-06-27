import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, BarChart3, ListChecks, BookOpen, Github } from "lucide-react";
import { TOPICS } from "@/lib/topics";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DSALab — Interactive DSA Visualizer" },
      {
        name: "description",
        content:
          "Master Data Structures & Algorithms with interactive visualizations: arrays, linked lists, trees, graphs, sorting, searching, and quizzes.",
      },
      { property: "og:title", content: "DSALab — Interactive DSA Visualizer" },
      {
        property: "og:description",
        content: "Learn DSA the visual way. Real algorithms, animated step-by-step.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Zap, title: "Interactive Learning", desc: "Every button runs real algorithm code on your inputs." },
  { icon: Sparkles, title: "Real-Time Visualization", desc: "Smooth Framer Motion animations for every step." },
  { icon: BarChart3, title: "Complexity Analysis", desc: "Compare time and space complexity at a glance." },
  { icon: ListChecks, title: "Quizzes & Progress", desc: "Test yourself and track scores across topics." },
];

function Landing() {
  const dsCards = TOPICS.filter((t) =>
    ["/array", "/linked-list", "/stack", "/queue", "/bst", "/graph", "/hash-table", "/heap"].includes(t.route),
  );
  return (
    <div className="gradient-bg">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs text-muted-foreground backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Interactive DSA Visualizer · v1
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl"
          >
            See algorithms <span className="gradient-text">come alive</span>.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg"
          >
            Run real operations on arrays, lists, trees, graphs and more. Step through sorting and searching,
            check complexity, take quizzes, and review every move in your history.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to="/array"
              className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/30 transition hover:translate-y-[-1px]"
            >
              Start visualizing <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/60 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:bg-card"
            >
              Take a quiz
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 pb-10">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass rounded-xl p-5"
            >
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <f.icon className="h-4 w-4" />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular DS */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Popular data structures</h2>
              <p className="mt-1 text-sm text-muted-foreground">Jump in and start operating.</p>
            </div>
            <Link to="/complexity" className="hidden sm:inline-flex text-sm text-primary hover:underline">
              See complexity →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dsCards.map((t, i) => {
              const Icon = t.icon;
              return (
                <motion.div
                  key={t.route}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                >
                  <Link
                    to={t.route}
                    className="group block h-full rounded-xl border border-border bg-card p-5 transition hover:border-primary/40 hover:shadow-xl"
                  >
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold">{t.label}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">Operations · Visualize · Explain</p>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                      Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/40 px-4 py-10 backdrop-blur">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-4 w-4 text-primary" /> DSALab
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              An open educational platform for learning algorithms visually.
            </p>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold">Learn</div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li><Link to="/array" className="hover:text-foreground">Arrays</Link></li>
              <li><Link to="/bst" className="hover:text-foreground">Trees</Link></li>
              <li><Link to="/graph" className="hover:text-foreground">Graphs</Link></li>
              <li><Link to="/sorting" className="hover:text-foreground">Sorting</Link></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold">More</div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li><Link to="/complexity" className="hover:text-foreground">Complexity</Link></li>
              <li><Link to="/quiz" className="hover:text-foreground">Quizzes</Link></li>
              <li>
                <a className="inline-flex items-center gap-1 hover:text-foreground" href="https://github.com" target="_blank" rel="noreferrer">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              </li>
              <li className="inline-flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> Docs (coming soon)</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-6xl text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} DSALab. Built for learners.
        </div>
      </footer>
    </div>
  );
}
