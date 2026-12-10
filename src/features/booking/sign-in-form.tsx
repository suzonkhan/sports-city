"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { checkCode, sendCode } from "@/features/booking/actions";
import { codeSchema, detailsSchema } from "@/features/booking/schemas";

const field =
  "mt-1 h-11 w-full rounded-sm border border-input bg-background px-3 aria-invalid:border-destructive";
const submit =
  "w-full rounded-full bg-electric text-electric-foreground hover:bg-electric-hover";

function Problem({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="mt-1 text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

/** Name and mobile, then the code. Demo: the code is shown, not texted. */
export function SignInForm({
  showDemoFill = false,
}: {
  showDemoFill?: boolean;
}) {
  const [demoCode, setDemoCode] = useState<string>();
  const details = useForm({ resolver: zodResolver(detailsSchema) });
  const code = useForm({ resolver: zodResolver(codeSchema) });

  const send = details.handleSubmit(async (values) => {
    // The server checks this again with the same schema.
    const result = await sendCode(values);
    if ("code" in result) {
      code.reset();
      setDemoCode(result.code);
    } else {
      details.setError("root", { message: result.error });
    }
  });

  const check = code.handleSubmit(async (values) => {
    const result = await checkCode(values);
    if (result) code.setError("code", { message: result.error });
  });

  if (demoCode) {
    const problem = code.formState.errors.code?.message;
    return (
      <form onSubmit={check} noValidate className="space-y-4">
        <p className="rounded-lg border border-dashed p-3 text-sm">
          Demo: no text message is sent. Your code is{" "}
          <strong data-testid="demo-code" className="tracking-widest">
            {demoCode}
          </strong>
        </p>
        <label className="block text-sm font-semibold">
          6-digit code
          <input
            {...code.register("code")}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? "code-problem" : undefined}
            className={field}
          />
        </label>
        <Problem id="code-problem" message={problem} />
        <Button
          type="submit"
          size="lg"
          disabled={code.formState.isSubmitting}
          className={submit}
        >
          Confirm number
        </Button>
        <Button
          type="button"
          variant="link"
          onClick={() => setDemoCode(undefined)}
        >
          Change number
        </Button>
      </form>
    );
  }

  const { errors } = details.formState;
  return (
    <form onSubmit={send} noValidate className="space-y-4">
      <div>
        <label className="block text-sm font-semibold">
          Your name
          <input
            {...details.register("name")}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-problem" : undefined}
            className={field}
          />
        </label>
        <Problem id="name-problem" message={errors.name?.message} />
      </div>
      <div>
        <label className="block text-sm font-semibold">
          Mobile number
          <input
            {...details.register("phone")}
            type="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-problem" : undefined}
            className={field}
          />
        </label>
        <Problem id="phone-problem" message={errors.phone?.message} />
      </div>
      <Problem id="send-problem" message={errors.root?.message} />
      <Button
        type="submit"
        size="lg"
        disabled={details.formState.isSubmitting}
        className={submit}
      >
        Send code
      </Button>
      {showDemoFill && (
        <div className="rounded-lg border border-dashed bg-muted/50 p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">Try Elite Demo Account</p>
              <p className="text-xs text-muted-foreground">
                Pre-loaded bookings &amp; QR Gate Passes on{" "}
                <span className="font-mono font-semibold text-foreground">
                  01814758170
                </span>
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                details.setValue("name", "ABG Elite Member", {
                  shouldValidate: true,
                });
                details.setValue("phone", "01814758170", {
                  shouldValidate: true,
                });
              }}
            >
              Fill demo details
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
