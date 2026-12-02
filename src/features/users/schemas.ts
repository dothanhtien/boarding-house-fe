import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .max(255, "Email exceeds 255 characters")
  .refine(
    (value) => value === "" || z.email().safeParse(value).success,
    "Email is invalid",
  );

const phoneField = z
  .string()
  .trim()
  .max(20, "Phone exceeds 20 characters")
  .regex(
    /^(\+?\d+)?$/,
    "Phone must contain only digits, optionally starting with +",
  );

const CONTACT_REQUIRED_MESSAGE = "Email or phone is required";

function requireContact(
  data: { email: string; phone: string },
  ctx: z.RefinementCtx,
) {
  if (data.email !== "" || data.phone !== "") return;

  for (const path of ["email", "phone"]) {
    ctx.addIssue({
      code: "custom",
      message: CONTACT_REQUIRED_MESSAGE,
      path: [path],
    });
  }
}

export const createUserSchema = z
  .object({
    email: emailField,
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .max(255, "Full name exceeds 255 characters"),
    phone: phoneField,
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password exceeds 72 characters"),
    passwordConfirmation: z
      .string()
      .min(1, "Password confirmation is required"),
    platformRoleId: z.string(),
  })
  .superRefine(requireContact)
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
  .object({
    email: emailField,
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .max(255, "Full name exceeds 255 characters"),
    phone: phoneField,
    isActive: z.boolean(),
  })
  .superRefine(requireContact);

export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
