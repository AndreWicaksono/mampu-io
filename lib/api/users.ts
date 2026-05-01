import 'server-only'
export interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    address: {
        street: string;
        suite: string;
        city: string;
        zipcode: string;
        geo: {
            lat: string;
            lng: string;
        };
    };
    phone: string;
    website: string;
    company: {
        name: string;
        catchPhrase: string;
        bs: string;
    };
}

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

export async function getUserById(id: string): Promise<User> {
    const baseUrl = process.env.USERS_API_URL;
    if (!baseUrl) {
        throw new Error("API URL is not configured");
    }
    const url = `${baseUrl}/${id}`;

    const res = await fetch(url, { next: { revalidate: 3600 } }); // Cache for 1 hour

    if (!res.ok) {
        throw new Error(`Failed to fetch user with ID ${id}`);
    }
    return res.json();
}