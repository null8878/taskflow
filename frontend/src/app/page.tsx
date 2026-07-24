"use client";

import Link from "next/link";
import { ArrowRight, Layout, Zap, Users } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface">
      <nav className="border-b border-surface-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <Layout className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="btn-ghost">
              Sign in
            </Link>
            <Link href="/auth/register" className="btn-primary">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="relative overflow-hidden px-6 pt-32 pb-32">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent/5 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-raised px-4 py-1.5 text-xs font-medium text-gray-400">
              <Zap className="h-3 w-3 text-accent" />
              Built for speed
            </div>
            <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight text-white md:text-7xl">
              Project management
              <br />
              <span className="text-accent">for modern teams</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-gray-400">
              TaskFlow gives you a clean, fast Kanban board to organize work,
              track progress, and ship projects on time. No bloat, no learning
              curve — just results.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/auth/register"
                className="btn-primary flex items-center gap-2 px-6 py-3 text-base"
              >
                Start for free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/auth/login" className="btn-secondary px-6 py-3 text-base">
                Sign in
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-surface-border px-6 py-24">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: Layout,
                title: "Kanban Boards",
                description:
                  "Drag-and-drop columns to organize tasks visually. Move work from To Do to Done in seconds.",
              },
              {
                icon: Zap,
                title: "Blazing Fast",
                description:
                  "Optimistic UI updates, minimal API calls, and local caching for an instant feel.",
              },
              {
                icon: Users,
                title: "Team Ready",
                description:
                  "Assign tasks, set priorities, add labels, and track who's doing what at a glance.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="card group transition-colors hover:border-surface-border/80"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent/20">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-surface-border px-6 py-24">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-white">
              Ready to get organized?
            </h2>
            <p className="mb-8 text-gray-400">
              Create your first board in seconds. No credit card required.
            </p>
            <Link
              href="/auth/register"
              className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-base"
            >
              Create your account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <footer className="border-t border-surface-border px-6 py-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between text-sm text-gray-500">
            <span>TaskFlow</span>
            <span>Built with Next.js &amp; TypeScript</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
