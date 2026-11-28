"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyEmailThunk } from "@/modules/identity/auth/redux/thunks/verify_email";
import { useAppDispatch, useAppSelector } from "@/shared/redux/hooks";
import { Loader2 } from "lucide-react";
import { resendVerifyEmailThunk } from "@/modules/identity/auth/redux/thunks/resend_verify_email";

function VerifyEmailPage() {
  const { status, isLoading, isInitializing, isResending, error, auth } = useAppSelector(
    (state) => state.authReducer
  );

  const dispatch = useAppDispatch();
  const router = useRouter();

  const [digits, setDigits] = useState(Array(6).fill(""));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (status === "signIn" && !isLoading && !error) {
      const requestedNext = new URLSearchParams(window.location.search).get("next");
      const safeNext = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.startsWith("/\\") && !requestedNext.includes("\\")
        ? requestedNext
        : "/home";
      router.push(safeNext);
    } else if (!auth && !isInitializing) {
      router.replace("/auth/sign-in");
    }
  }, [status, isLoading, isInitializing, isResending, error, auth, router]);

  function handleChange(value: string, index: number) {
    if (!/^[0-9]?$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleBackspace(
    ev: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) {
    if (ev.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!auth) return;
    const otpCode = digits.join("");
    if (otpCode.length !== 6) return;

    dispatch(
      verifyEmailThunk({ otpId: auth!.otp_id, otpCode, userId: auth!.user.id })
    );
  }

  function handleResend() {
    if (!auth) return;
    dispatch(resendVerifyEmailThunk({ email: auth!.user.email }));
  }

  if (!auth) {
    return <p className="p-8 text-center text-gray-500">Loading account…</p>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-semibold mb-4 text-center">
          Verify email
        </h1>

        <p className="text-sm text-slate-500 mb-8 text-center">
          Enter the 6-digit code we sent to{" "}
          <span className="font-medium text-black">{auth!.user.email}</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* OTP INPUTS */}
          <div className="flex justify-center gap-4 mb-4">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputsRef.current[idx] = el;
                }}
                type="text"
                maxLength={1}
                value={digit}
                inputMode="numeric"
                className="w-12 h-14 text-center text-xl border rounded-lg focus:ring-2 focus:ring-black outline-none"
                onChange={(e) => handleChange(e.target.value, idx)}
                onKeyDown={(e) => handleBackspace(e, idx)}
              />
            ))}
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error.message}</p>
          )}

          {/* Verify Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-2 rounded-md font-semibold flex justify-center items-center ${
              isLoading
                ? "bg-gray-300 text-black"
                : "bg-black hover:bg-gray-900 text-white"
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              "Verify email"
            )}
          </button>
        </form>
        {/* Resend Code */}
        <div className="mt-8 text-center text-sm text-slate-500">
          Didn’t receive the code?{" "}
          <button
            onClick={handleResend}
            disabled={isResending}
            className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1 disabled:opacity-70 transition-opacity"
          >
            <span className="relative flex items-center h-5">
              {isResending && (
                <Loader2 className="absolute left-0 h-4 w-4 animate-spin" />
              )}

              <span className={isResending ? "opacity-0" : "opacity-100"}>
                Resend email
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
