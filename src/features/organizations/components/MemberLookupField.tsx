"use client";

import React, { useRef, useState } from "react";
import { Search } from "lucide-react";
import Input from "@/components/form/input/InputField";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { HttpStatus } from "@/enums/httpStatus";
import { isValidEmail, normalizeEmail } from "@/utils/email";
import { isValidPhone, normalizePhone } from "@/utils/phone";
import { useLookupMemberCandidate } from "../mutations";
import type { MemberCandidate } from "../types";

type LookupMode = "phone" | "email";

interface MemberLookupFieldProps {
  id: string;
  organizationId: string;
  getProblem: (candidate: MemberCandidate) => string | null;
  onChange: (userId: string) => void;
  placeholders?: { phone: string; email: string };
  error?: boolean;
}

const modeButtonClassName = (active: boolean) =>
  `cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition ${
    active
      ? "bg-white text-gray-800 shadow-theme-xs dark:bg-gray-800 dark:text-white/90"
      : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
  }`;

export const memberCandidateProblem =
  (memberUserIds: Set<string>) => (candidate: MemberCandidate) => {
    if (candidate.isMember || memberUserIds.has(candidate.id))
      return "Already a member of this organization.";
    if (!candidate.isActive) return "This account is locked.";
    return null;
  };

const DEFAULT_PLACEHOLDERS = {
  phone: "Phone, e.g. 0912 345 678",
  email: "Email address",
};

export const MemberLookupField: React.FC<MemberLookupFieldProps> = ({
  id,
  organizationId,
  getProblem,
  onChange,
  placeholders = DEFAULT_PLACEHOLDERS,
  error = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<LookupMode>("phone");
  const [inputError, setInputError] = useState<string | null>(null);
  const [candidate, setCandidate] = useState<MemberCandidate | null>(null);
  const [notFoundQuery, setNotFoundQuery] = useState<string | null>(null);
  const lookupMutation = useLookupMemberCandidate();
  const lookupIdRef = useRef(0);

  const resetResult = () => {
    lookupIdRef.current += 1;
    setInputError(null);
    setCandidate(null);
    setNotFoundQuery(null);
    lookupMutation.reset();
    onChange("");
  };

  const switchMode = (next: LookupMode) => {
    if (next === mode) return;
    setMode(next);
    if (inputRef.current) inputRef.current.value = "";
    resetResult();
  };

  const handleFind = () => {
    const raw = inputRef.current?.value ?? "";
    resetResult();

    const value = mode === "phone" ? normalizePhone(raw) : normalizeEmail(raw);
    const isValid =
      mode === "phone" ? isValidPhone(value) : isValidEmail(value);
    if (!isValid) {
      setInputError(
        mode === "phone"
          ? "Enter a 10-digit phone number starting with 0 or +84"
          : "Enter a valid email address",
      );
      return;
    }

    const lookupId = lookupIdRef.current;
    lookupMutation.mutate(
      {
        organizationId,
        params: mode === "phone" ? { phone: value } : { email: value },
      },
      {
        onSuccess: (found) => {
          if (lookupId !== lookupIdRef.current) return;
          setCandidate(found);
          if (!getProblem(found)) onChange(found.id);
        },
        onError: (lookupError) => {
          if (lookupId !== lookupIdRef.current) return;
          if (lookupError.status === HttpStatus.NotFound)
            setNotFoundQuery(value);
        },
      },
    );
  };

  const lookupError =
    lookupMutation.error && lookupMutation.error.status !== HttpStatus.NotFound
      ? lookupMutation.error.message
      : null;
  const problem = candidate ? getProblem(candidate) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="inline-flex w-fit gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-900">
        <button
          type="button"
          className={modeButtonClassName(mode === "phone")}
          onClick={() => switchMode("phone")}
        >
          Phone
        </button>
        <button
          type="button"
          className={modeButtonClassName(mode === "email")}
          onClick={() => switchMode("email")}
        >
          Email
        </button>
      </div>

      <div className="flex items-start gap-3">
        <div className="flex-1">
          <Input
            key={mode}
            ref={inputRef}
            id={id}
            type={mode === "phone" ? "tel" : "text"}
            inputMode={mode === "phone" ? "tel" : "email"}
            placeholder={placeholders[mode]}
            error={!!inputError || error}
            hint={inputError ?? undefined}
            onChange={() => {
              if (
                candidate ||
                notFoundQuery ||
                inputError ||
                lookupMutation.isPending
              )
                resetResult();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleFind();
              }
            }}
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          startIcon={<Search className="h-4 w-4" aria-hidden />}
          disabled={lookupMutation.isPending}
          onClick={handleFind}
        >
          {lookupMutation.isPending ? "Finding..." : "Find"}
        </Button>
      </div>

      {lookupError && <p className="text-error-500 text-sm">{lookupError}</p>}

      {candidate && (
        <div className="rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
              {candidate.fullName}
            </p>
            {!candidate.isActive && (
              <Badge size="sm" color="error">
                Inactive
              </Badge>
            )}
          </div>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
            {[candidate.maskedPhone, candidate.maskedEmail]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {problem && <p className="text-error-500 mt-1 text-xs">{problem}</p>}
        </div>
      )}

      {notFoundQuery && (
        <p className="rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          No account found with{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {notFoundQuery}
          </span>
          . Ask them to sign up first, then look them up again.
        </p>
      )}
    </div>
  );
};
