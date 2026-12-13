"use client"
import { useEffect, useState } from "react";
import { signInThunk } from "@/modules/identity/auth/redux/thunks/sign_in";
import { useAppDispatch, useAppSelector } from "@/shared/redux/hooks";
import { getPostLoginPath } from "@/modules/identity/auth/utils/get_post_login_path";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

function SignInPage() {
  const { status, isLoading, error, auth } = useAppSelector(
    (state) => state.authReducer
  );
  const dispatch = useAppDispatch();

  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (status === "signIn" && !isLoading && !error) {
      router.replace(getPostLoginPath(auth?.session.jwtPayload.role, getRequestedNextPath()));
    } else if (status === "needsVerification" && !isLoading && !error) {
      const next = getRequestedNextPath() ?? "/home";
      router.push(next === "/home" ? "/auth/verify-email" : `/auth/verify-email?next=${encodeURIComponent(next)}`);
    }
    
  }, [status, isLoading, error, auth, router]);

  async function handleSignIn(ev: React.FormEvent) {
    ev.preventDefault();
    dispatch(signInThunk({ email, password }));
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-6">
        <h1 className="text-2xl font-semibold mb-2 text-center ">Sign in</h1>
        <p className="text-sm text-muted-foreground mb-6 text-center text-slate-500">
          Access your account using email and password.
        </p>
        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email:</label>
            <input
              type="email"
              className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="w-full rounded-lg border px-3 py-2 pr-20 focus:outline-none focus:ring-2 focus:ring-gray-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-slate-600"
              >
                {showPassword ? (
                  <EyeOff size={18} strokeWidth={2} />
                ) : (
                  <Eye size={18} strokeWidth={2} />
                )}
              </button>
            </div>
          </div>
          {error && (
            <div className="mb-3 text-sm text-red-600">{error.message}</div>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-2 rounded-md font-semibold flex justify-center items-center ${
              isLoading
                ? "bg-gray-300"
                : "bg-black hover:bg-gray-900 text-white"
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-black" />
            ) : (
              "Sign in"
            )}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-slate-500">
          {"Don't have an account?"}{" "}
          <a href="/auth/sign-up" className="text-sky-600 hover:underline">
            Register
          </a>
        </div>
      </div>
    </div>
  );
}

function getRequestedNextPath(): string | null {
  const requestedNext = new URLSearchParams(window.location.search).get("next");
  return requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.startsWith("/\\") && !requestedNext.includes("\\")
    ? requestedNext
    : null;
}

export default SignInPage;
