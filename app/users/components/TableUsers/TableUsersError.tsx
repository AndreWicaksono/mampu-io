"use client"

import { useRouter } from "next/navigation"

export default function TableUsersError() {
    const router = useRouter()

    return (
        <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-12 text-center shadow-sm">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                <svg
                    className="w-6 h-6 text-destructive"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 15c-.77 1.333.192 3 1.732 3z"
                    />
                </svg>
            </div>

            <h3 className="text-xl font-bold text-destructive tracking-tight">
                Directory Connection Failed
            </h3>

            <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                We couldn't reach the user service. This might be a temporary network hiccup.
            </p>

            <button
                className="mt-6 px-6 py-2 bg-destructive text-destructive-foreground rounded-lg font-semibold text-sm hover:bg-destructive/90 transition-all active:scale-95 flex items-center gap-2 mx-auto"
                onClick={() => router.refresh()}
                type="button"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Try Again
            </button>
        </div>
    )
}