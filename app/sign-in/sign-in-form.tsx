"use client";

import { MailCheck } from "lucide-react";
import { useActionState } from "react";

import { sendSignInLink, type SignInState } from "@/app/sign-in/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: SignInState = { status: "idle" };

export function SignInForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(
    sendSignInLink,
    initialState
  );

  if (state.status === "sent") {
    return (
      <div role="status">
        <MailCheck className="size-8 text-garden" aria-hidden="true" />

        <h2 className="mt-4 text-[1.375rem] font-bold leading-[1.25] md:text-[1.75rem]">Check your email</h2>

        <p className="mt-2 leading-7 text-muted-foreground">
          We sent a sign-in link to{" "}
          <strong className="break-words text-foreground">{state.email}</strong>
          . Open it on this device, in this browser.
        </p>

        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Nothing after a few minutes? Check your spam folder. Never forward the
          link: anyone who has it may be able to sign in as you.
        </p>

        <a
          href={`/sign-in?next=${encodeURIComponent(next)}`}
          className="mt-5 inline-block text-sm font-semibold text-garden hover:underline"
        >
          Use a different email
        </a>
      </div>
    );
  }

  const hasError = state.status === "error";

  return (
    <form action={formAction} noValidate>
      <input type="hidden" name="next" value={next} />

      <label htmlFor="email" className="text-sm font-semibold">
        Email address
      </label>

      <Input
        key={state.email}
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? "email-error" : undefined}
        className="mt-2 h-12 bg-paper px-4"
      />

      {hasError && (
        <p
          id="email-error"
          role="alert"
          className="mt-2 text-sm font-medium text-destructive"
        >
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-5 h-12 w-full">
        {pending ? "Sending..." : "Email me a sign-in link"}
      </Button>
    </form>
  );
}
