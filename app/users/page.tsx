import { Suspense } from "react"

import { EnrichedUser, getPosts, getTodos, getUsers } from "@/lib/api/users"

import TableUsers from "./components/TableUsers/TableUsers"
import TableUsersError from "./components/TableUsers/TableUsersError"
import TableUsersLoading from "./components/TableUsers/TableUsersLoading"

async function UsersListFetcher() {
    try {
        const [users, posts, todos] = await Promise.all([
            getUsers(),
            getPosts(),
            getTodos()
        ]);

        const enrichedUsers: EnrichedUser[] = users.map(user => ({
            ...user,
            totalPosts: posts.filter(p => p.userId === user.id).length,
            completedTodos: todos.filter(t => t.userId === user.id && t.completed).length,
            pendingTodos: todos.filter(t => t.userId === user.id && !t.completed).length,
        }));

        return <TableUsers initialUsers={enrichedUsers} />
    } catch (error) {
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