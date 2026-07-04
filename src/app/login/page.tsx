import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070b10]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4c7a70] border-t-transparent" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
