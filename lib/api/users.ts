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

export interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

export interface Todo {
    userId: number;
    id: number;
    title: string;
    completed: boolean;
}

export interface EnrichedUser extends User {
    totalPosts: number;
    completedTodos: number;
    pendingTodos: number;
}

export async function getUsers(): Promise<User[]> {
    const url = `${process.env.API_URL}/users`
    if (!url) {
        throw new Error("API URL is not configured")
    }

    const res = await fetch(url, { next: { revalidate: 60 } }) // ISR: revalidate every 60 s

    if (!res.ok) {
        throw new Error("Failed to fetch users data")
    }

    return res.json()
}

export async function getUserById(id: string): Promise<User> {
    const baseUrl = `${process.env.API_URL}/users`;
    if (!baseUrl) {
        throw new Error("API URL is not configured");
    }
    const url = `${baseUrl}/${id}`;

    const res = await fetch(url, { next: { revalidate: 60 } }); // ISR: revalidate every 60 s

    if (!res.ok) {
        throw new Error(`Failed to fetch user with ID ${id}`);
    }
    return res.json();
}

export async function getPosts(): Promise<Post[]> {
    const res = await fetch(`${process.env.API_URL}/posts`, { next: { revalidate: 60 } }); // ISR: revalidate every 60 s
    return res.json();
}

export async function getTodos(): Promise<Todo[]> {
    const res = await fetch(`${process.env.API_URL}/todos`, { next: { revalidate: 60 } }); // ISR: revalidate every 60 s
    return res.json();
}

// Add these to fetch user-specific data for the detail page
export async function getPostsByUserId(id: string): Promise<Post[]> {
    const res = await fetch(`${process.env.API_URL}/posts?userId=${id}`);
    return res.json();
}

export async function getTodosByUserId(id: string): Promise<Todo[]> {
    const res = await fetch(`${process.env.API_URL}/todos?userId=${id}`);
    return res.json();
}