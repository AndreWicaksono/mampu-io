import { Metadata } from "next";

import { Suspense } from "react";


import UserDetailsCard from "@/app/users/[id]/components/CardUserDetails/UserDetailsCard";
import UserDetailsError from "@/app/users/[id]/components/CardUserDetails/UserDetailsError";
import UserDetailsLoading from "@/app/users/[id]/components/CardUserDetails/UserDetailsLoading";

import { getUserById, getPostsByUserId, getTodosByUserId } from "@/lib/api/users";

import UserActivityTabs from "./components/UserActivityTabs";

interface UserDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export async function generateMetadata({ params }: UserDetailsPageProps): Promise<Metadata> {
    const { id } = await params;
    try {
        const user = await getUserById(id);
        return {
            title: `${user.name} (@${user.username}) | User Details`,
            description: `Detailed profile for ${user.name}, including contact information, company details, and address.`,
            openGraph: {
                title: `${user.name} (${user.company.name})`,
                description: `Email: ${user.email} | Phone: ${user.phone} | Website: ${user.website}`,
                url: `/users/${id}`,
            },
        };
    } catch {
        return {
            title: "User Not Found",
            description: "The requested user profile could not be found.",
        };
    }
}

async function UserDetailsFetcher({ id }: { id: string }) {
    try {
        const [user, posts, todos] = await Promise.all([
            getUserById(id),
            getPostsByUserId(id),
            getTodosByUserId(id)
        ]);

        return (
            <div className="space-y-10">
                <UserDetailsCard user={user} />
                <UserActivityTabs posts={posts} todos={todos} />
            </div>
        );
    } catch (error) {
        return <UserDetailsError />;
    }
}

export default async function UserDetailsPage({ params }: UserDetailsPageProps) {
    const { id } = await params;
    return (
        <main className="container max-w-5xl mx-auto py-12 px-4 md:px-8 space-y-8">
            <div className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight">User Details</h1>
                <p className="text-muted-foreground">Comprehensive overview of individual user profiles.</p>
            </div>
            <Suspense fallback={<UserDetailsLoading />}>
                <UserDetailsFetcher id={id} />
            </Suspense>
        </main>
    );
}