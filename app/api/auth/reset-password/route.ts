import { handleAuthProxy } from "@/lib/api/auth-helpers"

export async function POST(request: Request) {
  return handleAuthProxy("/auth/reset-password", request)
}
