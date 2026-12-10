"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { checkPromo } from "@/features/booking/actions";
import { promoSchema } from "@/features/booking/schemas";

export type Promo = { code: string; percent: number };

export function PromoField({
  applied,
  onApply,
}: {
  applied?: Promo;
  onApply: (promo?: Promo) => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(promoSchema),
    defaultValues: { code: "" },
  });

  const apply = handleSubmit(async (values) => {
    const result = await checkPromo(values);
    if ("error" in result) setError("code", { message: result.error });
    else onApply(result);
  });

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border bg-status-paid-bg py-1 pr-1 pl-3 text-status-paid">
        <p role="status" className="text-sm font-semibold">
          {applied.code}: {applied.percent}% off court hire
        </p>
        <Button
          variant="link"
          aria-label="Remove promo code"
          className="text-status-paid"
          onClick={() => {
            reset();
            onApply(undefined);
          }}
        >
          Remove
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={apply}>
      <div className="flex gap-2">
        <input
          {...register("code")}
          aria-label="Promo code"
          aria-invalid={errors.code ? true : undefined}
          aria-describedby={errors.code ? "promo-error" : undefined}
          placeholder="PROMO (ARENA10)"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-sm border border-input bg-background px-3 text-sm font-semibold uppercase placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 bg-stage-deep px-5 text-stage-foreground hover:bg-stage"
        >
          Apply
        </Button>
      </div>
      {errors.code && (
        <p
          id="promo-error"
          role="alert"
          className="mt-2 text-sm text-destructive"
        >
          {errors.code.message}
        </p>
      )}
    </form>
  );
}
