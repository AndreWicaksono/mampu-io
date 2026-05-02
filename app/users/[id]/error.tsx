"use client"

/**
 * app/users/[id]/error.tsx
 *
 * Next.js App Router error boundary for the /users/[id] segment.
 * This file MUST be a Client Component (the `reset` function is passed
 * by the framework and cannot be serialised over the network).
 *
 * It catches any error thrown inside the route segment — including
 * errors from Server Components that the framework re-throws on the
 * client — so the rest of the app keeps running.
 */

import Link from "next/link"

import { useEffect } from "react"

import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react"

interface ErrorProps {
    error: Error & { digest?: string }
    reset: () => void
}

export default function UserDetailsErrorBoundary({ error, reset }: ErrorProps) {
    // Log to an external error-reporting service in production
    useEffect(() => {
        console.error("[UserDetails Error Boundary]", error)
    }, [error])

    return (
        <main className="container max-w-5xl mx-auto py-12 px-4 md:px-8">
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center gap-6">

                {/* Icon */}
                <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center animate-pulse">
                    <AlertCircle className="w-10 h-10 text-destructive" aria-hidden />
                </div>

                {/* Title */}
                <div className="space-y-2 max-w-md">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Couldn&apos;t load user details
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Something went wrong while fetching this user&apos;s profile.
                        {error.digest && (
                            <span className="block mt-1 font-mono text-xs text-muted-foreground/60">
                                Error ID: {error.digest}
                            </span>
                        )}
                    </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                        id="error-retry-btn"
                        onClick={reset}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-95 transition-all"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Try again
                    </button>

                    <Link
                        href="/users"
                        id="error-back-link"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border bg-background text-sm font-semibold hover:bg-muted/60 active:scale-95 transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to list
                    </Link>
                </div>
            </div>
        </main>
    )
}
