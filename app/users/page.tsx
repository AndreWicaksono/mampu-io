import { Suspense } from "react"

import { getUsers } from "@/lib/api/users"

import TableUsers from "./components/TableUsers/TableUsers"
import TableUsersError from "./components/TableUsers/TableUsersError"
import TableUsersLoading from "./components/TableUsers/TableUsersLoading"

async function UsersListFetcher() {
    try {
        const users = await getUsers()
        return <TableUsers initialUsers={users} />
    } catch (error) {
        // Log error for internal monitoring
        console.error("UsersListFetcher Error:", error)

        return <TableUsersError />
    }
}

export default function UsersPage() {
    return (
        <main className="container mx-auto py-10 px-4 md:px-8">
            <h1 className="text-2xl font-bold tracking-tight mb-6">Users Directory</h1>

            <Suspense fallback={<TableUsersLoading />}>
                <UsersListFetcher />
            </Suspense>
        </main>
    )
}