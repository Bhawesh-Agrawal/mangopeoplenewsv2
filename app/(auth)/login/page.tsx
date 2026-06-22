import type { Metadata } from "next"
import LoginForm from "@/components/auth/LoginForm"

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to Mango People News to save articles, customize your dashboard, and participate in discussions.",
}

export default function LoginPage() {
  return <LoginForm />
}
