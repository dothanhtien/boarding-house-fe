import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useUpdateUser } from "../mutations";
import { UpdateUserFormValues, updateUserSchema } from "../schemas";
import { UpdateUserPayload, User } from "../types";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Switch from "@/components/form/switch/Switch";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { ApiError } from "@/lib/axios";
import { normalizeEmail } from "@/utils/email";
import { applyApiFormErrors } from "@/utils/formErrors";

interface EditUserModalProps {
  user: User;
  onClose: () => void;
}

export function EditUserModal({ user, onClose }: EditUserModalProps) {
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const updateUserMutation = useUpdateUser();

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, dirtyFields },
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      email: user.email ?? "",
      fullName: user.fullName,
      phone: user.phone ?? "",
      isActive: user.isActive,
    },
    mode: "all",
  });

  const emailValue = useWatch({ control, name: "email" });
  const isChangingEmail =
    emailValue.trim() !== "" &&
    normalizeEmail(emailValue) !== normalizeEmail(user.email ?? "");

  function handleClose() {
    setGeneralError(null);
    setWarning(null);
    updateUserMutation.reset();
    onClose();
  }

  function handleUpdateSuccess() {
    toast.success("User updated successfully");
    handleClose();
  }

  function onSubmit(values: UpdateUserFormValues) {
    setGeneralError(null);
    setWarning(null);

    const payload: UpdateUserPayload = {};
    if (dirtyFields.email) payload.email = values.email.trim() || null;
    if (dirtyFields.fullName) payload.fullName = values.fullName.trim();
    if (dirtyFields.phone) payload.phone = values.phone.trim() || null;
    if (dirtyFields.isActive) payload.isActive = values.isActive;

    if (Object.keys(payload).length === 0) {
      setWarning("You haven't changed anything yet");
      return;
    }

    updateUserMutation.mutate(
      { id: user.id, payload },
      {
        onSuccess: handleUpdateSuccess,
        onError: (error: ApiError) => {
          applyApiFormErrors(
            error,
            ["email", "fullName", "phone", "isActive"],
            setError,
            setGeneralError,
          );
        },
      },
    );
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[500px]"
      closeOnBackdropClick={false}
    >
      <div className="no-scrollbar relative w-full max-w-[500px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          Edit user
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          Update the user&apos;s account information.
        </p>

        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          {warning && <p className="text-warning-500 text-sm">{warning}</p>}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              error={!!errors.email}
              hint={
                errors.email?.message ??
                (isChangingEmail
                  ? "We'll email a confirmation link to the new address."
                  : undefined)
              }
              {...register("email", { deps: "phone" })}
            />
          </div>

          <div>
            <Label htmlFor="fullName">
              Full name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="fullName"
              type="text"
              error={!!errors.fullName}
              hint={errors.fullName?.message}
              {...register("fullName")}
            />
          </div>

          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="text"
              error={!!errors.phone}
              hint={errors.phone?.message}
              {...register("phone", { deps: "email" })}
            />
          </div>

          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Switch
                label="Active"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <div className="mt-2 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button disabled={updateUserMutation.isPending}>
              {updateUserMutation.isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
}
