export default function AuthLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin"
        style={{
          width: "24px", height: "24px",
          border: "2px solid var(--border)",
          borderTop: "2px solid var(--accent)",
          borderRadius: "50%",
        }} />
    </div>
  )
}
