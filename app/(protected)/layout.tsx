// app/(protected)/layout.tsx
// Intentionally minimal — each role has its own layout.tsx
// that fully manages its shell, sidebar, and navigation.

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>
}