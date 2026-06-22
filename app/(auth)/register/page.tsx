import type { Metadata } from "next"
import RegisterForm from "@/components/auth/RegisterForm"

export const metadata: Metadata = {
  title: "Register",
  description: "Create a free Mango People News account to bookmark articles, join the conversation, and get curated financial updates.",
}

export default function RegisterPage() {
  return <RegisterForm />
}
