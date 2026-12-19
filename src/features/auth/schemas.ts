import { z } from "zod";
import { password } from "@/utils/schemas";
import { isValidEmail, normalizeEmail } from "@/utils/email";
import { isValidPhone, normalizePhone } from "@/utils/phone";

const emailField = z
  .string()
  .trim()
  .max(255, "Email exceeds 255 characters")
  .refine((value) => value === "" || isValidEmail(normalizeEmail(value)), {
    message: "Email is invalid",
  });

export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .max(255, "Full name exceeds 255 characters"),
    email: emailField,
    phone: z
      .string()
      .trim()
      .refine((value) => value === "" || isValidPhone(normalizePhone(value)), {
        message: "Phone must be a 10-digit number starting with 0 or +84",
      }),
    password: password(),
    passwordConfirmation: z
      .string()
      .min(1, "Password confirmation is required"),
  })
  .refine((data) => data.email !== "" || data.phone !== "", {
    message: "Email or phone is required",
    path: ["email"],
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const resendVerificationSchema = z.object({
  email: emailField.refine((value) => value !== "", {
    message: "Email is required",
  }),
});

export type ResendVerificationFormValues = z.infer<
  typeof resendVerificationSchema
>;
