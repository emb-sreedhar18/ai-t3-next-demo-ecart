import LoginForm from "../../features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen grid place-items-center bg-gradient-to-br from-blue-50 to-saffron-50 p-4 font-sans sm:p-6 dark:bg-blue-900">
      <LoginForm />
    </main>
  );
}
