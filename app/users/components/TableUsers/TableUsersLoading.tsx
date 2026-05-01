export default function TableUsersLoading() {
    return (
        <div className="container mx-auto py-10 space-y-4">
            <div className="h-8 w-48 bg-muted animate-pulse rounded-md" />
            <div className="h-10 w-full bg-muted animate-pulse rounded-md" />
            <div className="rounded-lg border border-border">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 w-full border-b border-border last:border-0 flex items-center px-4 space-x-4">
                        <div className="h-4 w-full bg-muted animate-pulse rounded" />
                    </div>
                ))}
            </div>
        </div>
    )
}