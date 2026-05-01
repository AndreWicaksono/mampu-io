import 'server-only'

export async function getUsers() {
    const url = process.env.USERS_API_URL
    if (!url) {
        throw new Error("API URL is not configured")
    }

    const res = await fetch(url, { next: { revalidate: 3600 } }) // Cache for 1 hour

    if (!res.ok) {
        throw new Error("Failed to fetch users data")
    }

    return res.json()
}