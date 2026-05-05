import { Suspense } from "react";
import LoginForm from "./_form";

// Wrap login form in Suspense — required because _form uses useSearchParams
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
