export default function TableUsersError() {
    return (
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-8 text-center">
            <h3 className="text-lg font-semibold text-destructive">Failed to load users</h3>
            <p className="text-sm text-muted-foreground mt-1">
                There was a problem connecting to the user directory service.
                Please refresh the page to try again.
            </p>
        </div>
    )
}