import Link from "next/link";
import { Suspense } from "react";
import { SignUpButton, Show } from "@clerk/nextjs";
import { BarChart3, Link2, ShieldCheck, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    icon: Zap,
    title: "Instant short links",
    description:
      "Paste a long URL and get a clean, shareable short link in seconds.",
  },
  {
    icon: BarChart3,
    title: "Track every click",
    description:
      "See how your links perform so you know what resonates with your audience.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    description:
      "Your links are tied to your account and only you can manage them.",
  },
];

const steps = [
  { title: "Sign up", description: "Create a free account in a few clicks." },
  { title: "Paste your URL", description: "Add the long link you want to share." },
  { title: "Share it", description: "Copy your short link and send it anywhere." },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-16 px-6 py-16">
      <section className="flex max-w-2xl flex-col items-center gap-6 text-center">
        <Badge variant="secondary">
          <Link2 data-icon="inline-start" />
          Link shortener
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Shorten links. Share smarter.
        </h1>
        <p className="text-lg text-muted-foreground">
          Turn long, messy URLs into short links that are easy to share, and
          keep them all in one place.
        </p>
        <Suspense>
          <Show when="signed-out">
            <SignUpButton mode="modal">
              <Button size="lg">Get started for free</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Button size="lg" nativeButton={false} render={<Link href="/dashboard" />}>
              Go to dashboard
            </Button>
          </Show>
        </Suspense>
      </section>

      <section className="grid w-full max-w-5xl gap-4 md:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <Card key={title}>
            <CardHeader>
              <Icon />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <Separator className="max-w-5xl" />

      <section className="flex w-full max-w-5xl flex-col gap-6">
        <h2 className="text-center text-2xl font-semibold tracking-tight">
          How it works
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <Card key={step.title}>
              <CardHeader>
                <Badge variant="outline">Step {i + 1}</Badge>
                <CardTitle>{step.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {step.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
