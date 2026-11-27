"use client";
import { bn } from "@/i18n/bn";
import { Container } from "@/components/ui/primitives";
import { Button, LinkButton } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="max-w-xl py-16 text-center">
      <h1 className="text-3xl">কিছু একটা সমস্যা হয়েছে</h1>
      <p className="mt-2 text-ink-600">পাতাটি লোড করা যায়নি। একটু পরে আবার চেষ্টা করো।</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>{bn.common.retry}</Button>
        <LinkButton href="/" variant="outline">{bn.common.home}</LinkButton>
      </div>
    </Container>
  );
}
