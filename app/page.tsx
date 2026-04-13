
import { Button } from "@/components/ui/button";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import {
  BarChart3,
  Link2,
  MousePointerClick,
  Settings2,
  Shield,
  Zap,
} from "lucide-react";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
      <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

interface StepProps {
  number: string;
  title: string;
  description: string;
}

function Step({ number, title, description }: StepProps): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg font-bold">
        {number}
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{description}</p>
    </div>
  );
}

export default function Home(): React.JSX.Element {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center px-4 py-28 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
          <Zap className="size-3.5 text-primary" />
          Fast, simple, and reliable URL shortening
        </div>
        <h1 className="mt-6 max-w-3xl text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
          Shorten links.{" "}
          <span className="text-primary">Track results.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Turn long, unwieldy URLs into clean, shareable links in seconds. Monitor
          every click with detailed analytics — all in one place.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <SignUpButton mode="modal">
            <Button size="lg" className="gap-2 px-8">
              Get Started Free
            </Button>
          </SignUpButton>
          <SignInButton mode="modal">
            <Button variant="outline" size="lg" className="gap-2 px-8">
              Sign In
            </Button>
          </SignInButton>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground">
              Everything you need
            </h2>
            <p className="mt-3 text-muted-foreground">
              A complete toolkit for managing and tracking your shortened links.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Link2 className="size-6" />}
              title="Instant URL Shortening"
              description="Paste any long URL and get a compact, shareable link in milliseconds. No sign-up required to try it out."
            />
            <FeatureCard
              icon={<MousePointerClick className="size-6" />}
              title="Click Tracking"
              description="See exactly how many times each link is clicked. Understand which links perform best at a glance."
            />
            <FeatureCard
              icon={<BarChart3 className="size-6" />}
              title="Detailed Analytics"
              description="Gain insights into your link traffic over time. Make data-driven decisions with clear, easy-to-read stats."
            />
            <FeatureCard
              icon={<Settings2 className="size-6" />}
              title="Link Management"
              description="Organize, edit, and delete your links from a single dashboard. Keep your workspace tidy and efficient."
            />
            <FeatureCard
              icon={<Shield className="size-6" />}
              title="Secure & Reliable"
              description="Every link is protected under your account. Built on enterprise-grade infrastructure for 99.9% uptime."
            />
            <FeatureCard
              icon={<Zap className="size-6" />}
              title="Lightning Fast Redirects"
              description="Visitors are redirected to your destination in under 100 ms, ensuring a seamless experience every time."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-4 py-20 border-t border-border">
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold text-foreground">How it works</h2>
            <p className="mt-3 text-muted-foreground">
              Three simple steps to start shortening and tracking your links.
            </p>
          </div>
          <div className="grid gap-10 sm:grid-cols-3">
            <Step
              number="1"
              title="Create your account"
              description="Sign up for free in seconds using your email or a social login. No credit card needed."
            />
            <Step
              number="2"
              title="Shorten your link"
              description="Paste any long URL into the dashboard and instantly receive a compact, branded short link."
            />
            <Step
              number="3"
              title="Share & track"
              description="Share your link anywhere and watch real-time click data roll in on your analytics dashboard."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-24 text-center border-t border-border">
        <h2 className="text-3xl font-bold text-foreground">
          Ready to get started?
        </h2>
        <p className="mt-4 text-muted-foreground max-w-md mx-auto">
          Join today and start shortening links for free. No credit card required.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <SignUpButton mode="modal">
            <Button size="lg" className="gap-2 px-8">
              Create Free Account
            </Button>
          </SignUpButton>
        </div>
      </section>
    </div>
  );
}
