"use client";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleButton } from "./google-button";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type SignupFormData = z.infer<typeof signupSchema>;

export function SignupForm() {
  const { signUp } = useSignUp();
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    if (!signUp) return;
    setServerError("");
    setEmail(data.email);
    try {
      await signUp.create({
        firstName: data.name.split(" ")[0],
        lastName: data.name.split(" ")[1] || "",
        emailAddress: data.email,
        password: data.password,
      });
      await (signUp as any).prepareEmailAddressVerification({ strategy: "email_code" });
      setVerifying(true);
    } catch (err: any) {
      setServerError(err.errors?.[0]?.message || "Something went wrong");
    }
  };

  const onVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;
    setVerifyLoading(true);
    setVerifyError("");
    try {
      const result = await (signUp as any).attemptEmailAddressVerification({ code });
      if (result && (result as any).status === "complete") {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setVerifyError(err.errors?.[0]?.message || "Invalid code");
    } finally {
      setVerifyLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#0A2540]">Check your email</h1>
          <p className="mt-2 text-sm text-[#425466]">We sent a verification code to {email}</p>
        </div>
        <div className="bg-white border border-[#E3E8EE] rounded-2xl p-8 shadow-[0_2px_4px_rgba(10,37,64,.04),0_8px_24px_rgba(10,37,64,.06)]">
          {verifyError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{verifyError}</div>
          )}
          <form onSubmit={onVerify} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[#0A2540] mb-1.5 block">Verification code</label>
              <Input
                type="text"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full h-11" disabled={verifyLoading}>
              {verifyLoading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Verifying...
                </span>
              ) : "Verify email"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-[#0A2540]">Start Building Free</h1>
        <p className="mt-2 text-sm text-[#425466]">Your first internal tool is free. No credit card needed.</p>
      </div>
      <div className="bg-white border border-[#E3E8EE] rounded-2xl p-8 shadow-[0_2px_4px_rgba(10,37,64,.04),0_8px_24px_rgba(10,37,64,.06)]">
        <GoogleButton label="Sign up with Google" />
        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-[#EDF1F6]" />
          <span className="text-xs text-[#697386] uppercase tracking-wider">or</span>
          <div className="h-px flex-1 bg-[#EDF1F6]" />
        </div>
        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{serverError}</div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#0A2540] mb-1.5 block">Full name</label>
            <Input
              type="text"
              placeholder="Jane Doe"
              {...register("name")}
              className={errors.name ? "border-red-400" : ""}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-[#0A2540] mb-1.5 block">Work email</label>
            <Input
              type="email"
              placeholder="you@company.com"
              {...register("email")}
              className={errors.email ? "border-red-400" : ""}
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-[#0A2540] mb-1.5 block">Password</label>
            <Input
              type="password"
              placeholder="At least 8 characters"
              {...register("password")}
              className={errors.password ? "border-red-400" : ""}
            />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full h-11" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <span className="inline-block w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Creating account...
              </span>
            ) : "Create account"}
          </Button>
        </form>
        <p className="text-center text-sm text-[#425466] mt-6">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#635BFF] hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}