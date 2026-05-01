"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import * as React from "react"

import { Input } from "@/components/ui/input"

import { User } from "@/lib/api/users"

const TableUsers: React.FC<{ initialUsers: User[] }> = ({ initialUsers }) => {
    const [search, setSearch] = React.useState("")
    const [debouncedSearch, setDebouncedSearch] = React.useState("")
    const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("asc")

    const router = useRouter()

    // Debounce search input
    React.useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search)
        }, 300)

        return () => clearTimeout(timer)
    }, [search])

    const filteredAndSortedUsers = React.useMemo(() => {
        return initialUsers
            .filter(
                (user) =>
                    user.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                    user.email.toLowerCase().includes(debouncedSearch.toLowerCase())
            )
            .sort((a, b) => {
                const nameA = a.name.toLowerCase()
                const nameB = b.name.toLowerCase()
                if (sortOrder === "asc") return nameA > nameB ? 1 : -1
                return nameA < nameB ? 1 : -1
            })
    }, [initialUsers, debouncedSearch, sortOrder])

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <Input
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-sm"
                />
                <button
                    onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                    className="text-sm font-medium hover:underline px-2"
                >
                    Sort by Name: {sortOrder === "asc" ? "A-Z" : "Z-A"}
                </button>
            </div>

            <div className="relative w-full overflow-auto rounded-lg border border-border bg-card">
                <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b border-border bg-muted/50">
                        <tr className="border-b transition-colors">
                            <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Name</th>
                            <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Email</th>
                            <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Website</th>
                        </tr>
                    </thead>
                    <tbody className="[&_tr:last-child]:border-0">
                        {filteredAndSortedUsers.length > 0 ? (
                            filteredAndSortedUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-b transition-colors hover:bg-muted/30 cursor-pointer group"
                                    onClick={() => router.push(`/users/${user.id}`)}
                                >
                                    <td className="p-4 align-middle font-medium">
                                        <Link
                                            href={`/users/${user.id}`}
                                            className="text-primary hover:underline"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {user.name}
                                        </Link>
                                    </td>
                                    <td className="p-4 align-middle text-muted-foreground">{user.email}</td>
                                    <td className="p-4 align-middle">
                                        <a
                                            href={`https://${user.website}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary hover:underline"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {user.website}
                                        </a>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={3} className="h-24 text-center">No results found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default TableUsers;