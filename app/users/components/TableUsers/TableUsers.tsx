"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

import { EnrichedUser } from "@/lib/api/users"

const PAGE_SIZE = 5

export default function TableUsers({ initialUsers }: { initialUsers: EnrichedUser[] }) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const [isPending, startTransition] = React.useTransition()

    // URL-derived values — the committed source of truth
    const filter = searchParams.get("filter") || "all"
    const sort = searchParams.get("sort") || "name_asc"
    const searchParamValue = searchParams.get("search") || ""
    const currentPage = Number(searchParams.get("page") || "1")

    // Local input state — follows what the user is typing, not the URL.
    const [localSearch, setLocalSearch] = React.useState(searchParamValue)

    /**
     * lastPushedSearchRef — tracks what WE last wrote to the URL.
     * Lets us distinguish our own push vs Back/Fwd navigation.
     */
    const lastPushedSearchRef = React.useRef(searchParamValue)

    // Sync input ← URL only on real external navigation (Back / Fwd)
    React.useEffect(() => {
        if (searchParamValue !== lastPushedSearchRef.current) {
            setLocalSearch(searchParamValue)
            lastPushedSearchRef.current = searchParamValue
        }
    }, [searchParamValue])

    // ------------------------------------------------------------------
    // Helpers to build updated URLSearchParams
    // ------------------------------------------------------------------

    /** Apply filter/sort/search changes and always reset page to 1. */
    const pushParams = (overrides: Record<string, string | null>) => {
        const params = new URLSearchParams(searchParams.toString())
        // Always reset page when any filter changes
        params.delete("page")
        for (const [k, v] of Object.entries(overrides)) {
            if (v === null || v === "" || v === "all") params.delete(k)
            else params.set(k, v)
        }
        startTransition(() => {
            router.push(`${pathname}?${params.toString()}`, { scroll: false })
        })
    }

    const goToPage = (page: number) => {
        const params = new URLSearchParams(searchParams.toString())
        if (page <= 1) params.delete("page")
        else params.set("page", String(page))
        startTransition(() => {
            router.push(`${pathname}?${params.toString()}`, { scroll: false })
        })
    }

    // Commit the current localSearch to the URL explicitly.
    const commitSearch = (value: string) => {
        const trimmed = value.trim()
        lastPushedSearchRef.current = trimmed
        pushParams({ search: trimmed || null })
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        commitSearch(localSearch)
    }

    const handleParamChange = (key: string, value: string) => {
        pushParams({ [key]: value })
    }

    // ------------------------------------------------------------------
    // Filter / sort (all rows, before slicing)
    // ------------------------------------------------------------------
    const filteredAndSorted = React.useMemo(() => {
        let result = initialUsers.filter(u =>
            u.name.toLowerCase().includes(searchParamValue.toLowerCase()) ||
            u.email.toLowerCase().includes(searchParamValue.toLowerCase())
        )

        switch (filter) {
            case "power_users":
                result = result.filter(u => u.totalPosts > 5)
                break
            case "efficient":
                result = result.filter(u => u.completedTodos > u.pendingTodos)
                break
            case "high_backlog":
                result = result.filter(u => u.pendingTodos >= 10)
                break
        }

        return result.sort((a, b) => {
            if (sort === "name_asc") return a.name.localeCompare(b.name)
            if (sort === "name_desc") return b.name.localeCompare(a.name)
            return 0
        })
    }, [initialUsers, searchParamValue, filter, sort])

    // ------------------------------------------------------------------
    // Pagination
    // ------------------------------------------------------------------
    const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE))
    // Clamp page to valid range in case filters reduce the total
    const safePage = Math.min(Math.max(1, currentPage), totalPages)
    const pageStart = (safePage - 1) * PAGE_SIZE
    const pageEnd = pageStart + PAGE_SIZE
    const pageRows = filteredAndSorted.slice(pageStart, pageEnd)

    const isFiltered = localSearch !== "" || filter !== "all"

    return (
        <div className="space-y-6">
            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">

                {/*
                  * Single <form> covers all commit gestures:
                  *   - Desktop Enter key
                  *   - Click the Search button
                  *   - Mobile virtual keyboard action key ("Go" / "Search" / "Done")
                  */}
                <form
                    onSubmit={handleSubmit}
                    className="flex w-full md:max-w-sm gap-2"
                >
                    <div className="relative flex-1">
                        <Input
                            type="search"
                            placeholder="Search users..."
                            value={localSearch}
                            onChange={(e) => setLocalSearch(e.target.value)}
                            className={`pr-8 transition-opacity ${isPending ? "opacity-70" : "opacity-100"}`}
                        />
                        {isPending && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin pointer-events-none" />
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="px-4 h-10 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0"
                    >
                        Search
                    </button>
                </form>

                <select
                    value={filter}
                    onChange={(e) => handleParamChange("filter", e.target.value)}
                    className="border border-border rounded-md px-3 py-2 text-sm bg-background cursor-pointer hover:bg-muted/50 transition-colors h-10 w-full md:w-auto focus:ring-2 focus:ring-primary outline-none"
                >
                    <option value="all">All Directory</option>
                    <option value="power_users">Top Contributors ({">"} 5 Posts)</option>
                    <option value="efficient">High Completion Rate</option>
                    <option value="high_backlog">High Backlog (10+ Pending)</option>
                </select>

                {isFiltered && (
                    <button
                        onClick={() => {
                            setLocalSearch("")
                            lastPushedSearchRef.current = ""
                            router.push(pathname)
                        }}
                        className="text-xs font-bold text-destructive hover:underline uppercase tracking-tight shrink-0"
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Content View */}
            <div className={`transition-all duration-300 ${isPending ? "grayscale-[0.4] opacity-80 pointer-events-none" : "opacity-100"}`}>
                {filteredAndSorted.length > 0 ? (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-hidden rounded-xl border border-border bg-card">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-muted/50 border-b">
                                    <tr>
                                        <th className="p-4 font-semibold">Name</th>
                                        <th className="p-4 font-semibold">Website</th>
                                        <th className="p-4 font-semibold text-center">Activity</th>
                                        <th className="p-4 font-semibold text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {pageRows.map(user => (
                                        <tr key={user.id}
                                            className="hover:bg-slate-100/80 transition-colors hover:cursor-pointer"
                                            onClick={() => router.push(`/users/${user.id}`)}>
                                            <td className="p-4">
                                                <div className="font-bold text-foreground">{user.name}</div>
                                                <div className="text-xs text-muted-foreground">{user.email}</div>
                                            </td>
                                            <td className="p-4">
                                                <a
                                                    href={`https://${user.website}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="text-xs text-primary hover:underline truncate max-w-[140px] block"
                                                >
                                                    {user.website}
                                                </a>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex justify-center gap-2">
                                                    <Badge variant="outline">Posts: {user.totalPosts}</Badge>
                                                    <Badge variant="secondary">Pending: {user.pendingTodos}</Badge>
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={() => router.push(`/users/${user.id}`)}
                                                    className="font-semibold text-primary hover:underline"
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="grid grid-cols-1 gap-4 md:hidden">
                            {pageRows.map(user => (
                                <div
                                    key={user.id}
                                    onClick={() => router.push(`/users/${user.id}`)}
                                    className="p-5 bg-card border border-border rounded-2xl shadow-sm active:scale-[0.98] transition-transform"
                                >
                                    <div className="font-black text-lg mb-1">{user.name}</div>
                                    <div className="text-xs text-muted-foreground">{user.email}</div>
                                    <a
                                        href={`https://${user.website}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-xs text-primary hover:underline block mb-3 truncate"
                                    >
                                        {user.website}
                                    </a>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline">Posts: {user.totalPosts}</Badge>
                                        <Badge variant="secondary">Pending: {user.pendingTodos}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-6 gap-4">
                                <p className="text-sm text-muted-foreground">
                                    Showing{" "}
                                    <span className="font-semibold text-foreground">
                                        {pageStart + 1}–{Math.min(pageEnd, filteredAndSorted.length)}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-semibold text-foreground">{filteredAndSorted.length}</span>{" "}
                                    users
                                </p>

                                <nav
                                    className="flex items-center gap-1"
                                    aria-label="Pagination"
                                >
                                    {/* Prev */}
                                    <button
                                        id="pagination-prev"
                                        onClick={() => goToPage(safePage - 1)}
                                        disabled={safePage <= 1 || isPending}
                                        aria-label="Previous page"
                                        className="flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-background text-sm font-medium hover:bg-muted/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        ‹
                                    </button>

                                    {/* Page numbers */}
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                        <button
                                            key={page}
                                            id={`pagination-page-${page}`}
                                            onClick={() => goToPage(page)}
                                            disabled={isPending}
                                            aria-current={page === safePage ? "page" : undefined}
                                            className={`w-9 h-9 rounded-lg border text-sm font-medium transition-colors
                                                ${page === safePage
                                                    ? "border-primary bg-primary text-primary-foreground"
                                                    : "border-border bg-background hover:bg-muted/60"
                                                } disabled:opacity-40`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    {/* Next */}
                                    <button
                                        id="pagination-next"
                                        onClick={() => goToPage(safePage + 1)}
                                        disabled={safePage >= totalPages || isPending}
                                        aria-label="Next page"
                                        className="flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-background text-sm font-medium hover:bg-muted/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        ›
                                    </button>
                                </nav>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="py-20 text-center border-2 border-dashed border-border rounded-2xl bg-muted/20">
                        <p className="text-muted-foreground font-medium">No results found for "{localSearch}"</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">Try a different search term or reset filters.</p>
                    </div>
                )}
            </div>
        </div>
    )
}