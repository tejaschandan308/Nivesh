import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <main className="px-4 py-12">
      <AuthForm mode="signup" />
      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-medium text-leaf-700" href="/login">
          Log in
        </Link>
      </p>
    </main>
  );
}
