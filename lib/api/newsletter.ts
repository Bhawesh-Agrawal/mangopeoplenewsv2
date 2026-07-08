async function apiFetch(input: string, init?: RequestInit) {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  return res.json()
}

export function subscribeNewsletter(
  email: string,
  full_name?: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch("/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email, full_name, source: "homepage" }),
  })
}

export function subscribeNewsletterFooter(
  email: string,
  full_name?: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch("/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email, full_name, source: "footer" }),
  })
}

export function subscribeNewsletterModal(
  email: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch("/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email, source: "modal" }),
  })
}
