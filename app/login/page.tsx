import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <main className="px-4 py-12">
      <AuthForm mode="login" />
      <p className="mt-5 text-center text-sm text-slate-600">
        New to Nivesh?{" "}
        <Link className="font-medium text-leaf-700" href="/signup">
          Create an account
        </Link>
      </p>
    </main>
  );
}
