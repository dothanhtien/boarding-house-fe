"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import type { ApiError } from "@/lib/axios";
import { normalizeEmail } from "@/utils/email";
import { applyApiFormErrors } from "@/utils/formErrors";
import { normalizePhone } from "@/utils/phone";
import { useRegister } from "../mutations";
import { signUpSchema, type SignUpFormValues } from "../schemas";
import { AuthPanel } from "./AuthPanel";

export const SignUpForm: React.FC = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const registerMutation = useRegister();
  const isSubmitting = registerMutation.isPending || isRedirecting;
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      passwordConfirmation: "",
    },
    mode: "all",
  });

  const onSubmit = (values: SignUpFormValues) => {
    setGeneralError(null);
    const email = values.email ? normalizeEmail(values.email) : undefined;
    const phone = values.phone ? normalizePhone(values.phone) : undefined;

    registerMutation.mutate(
      {
        fullName: values.fullName.trim(),
        email,
        phone,
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
      },
      {
        onSuccess: (user) => {
          setIsRedirecting(true);
          if (user.awaitingEmailVerification) {
            router.push(
              ROUTES.checkEmail({ email: user.email ?? email, sent: true }),
            );
            return;
          }
          toast.success("Account created. You can sign in now.");
          router.push(ROUTES.signInWith({ identifier: email ?? phone }));
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            error,
            ["fullName", "email", "phone", "password", "passwordConfirmation"],
            setError,
            setGeneralError,
          );
        },
      },
    );
  };

  return (
    <AuthPanel
      title="Sign Up"
      description={
        <p>Create an account with your email, your phone number, or both.</p>
      }
    >
      <Form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {generalError && (
          <p className="text-error-500 text-sm" role="alert">
            {generalError}
          </p>
        )}

        <div>
          <Label htmlFor="signUpFullName">
            Full name <span className="text-error-500">*</span>
          </Label>
          <Input
            id="signUpFullName"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            error={!!errors.fullName}
            hint={errors.fullName?.message}
            {...register("fullName")}
          />
        </div>

        <div>
          <Label htmlFor="signUpEmail">Email</Label>
          <Input
            id="signUpEmail"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={!!errors.email}
            hint={
              errors.email?.message ??
              "We'll send a link to verify this address."
            }
            {...register("email", { deps: ["phone"] })}
          />
        </div>

        <div>
          <Label htmlFor="signUpPhone">Phone</Label>
          <Input
            id="signUpPhone"
            type="tel"
            autoComplete="tel"
            placeholder="0901234567"
            error={!!errors.phone}
            hint={errors.phone?.message}
            {...register("phone", { deps: ["email"] })}
          />
        </div>

        <div>
          <Label htmlFor="signUpPassword">
            Password <span className="text-error-500">*</span>
          </Label>
          <div className="relative">
            <Input
              id="signUpPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              error={!!errors.password}
              hint={errors.password?.message}
              {...register("password", {
                onChange: () => {
                  if (getValues("passwordConfirmation")) {
                    trigger("passwordConfirmation");
                  }
                },
              })}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-[22px] right-4 z-30 -translate-y-1/2 cursor-pointer"
            >
              {showPassword ? (
                <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
              ) : (
                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div>
          <Label htmlFor="signUpPasswordConfirmation">
            Confirm password <span className="text-error-500">*</span>
          </Label>
          <Input
            id="signUpPasswordConfirmation"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            error={!!errors.passwordConfirmation}
            hint={errors.passwordConfirmation?.message}
            {...register("passwordConfirmation")}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          size="sm"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Sign Up"}
        </Button>
      </Form>

      <p className="mt-5 text-center text-sm text-gray-700 sm:text-start dark:text-gray-400">
        Already have an account?{" "}
        <Link
          href={ROUTES.signIn}
          className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
        >
          Sign In
        </Link>
      </p>
    </AuthPanel>
  );
};
