import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function UserDetailsLoading() {
    return (
        <Card className="max-w-3xl mx-auto overflow-hidden border-none shadow-xl animate-pulse">
            <div className="h-24 bg-muted" />
            <CardHeader className="flex flex-row items-end justify-between -mt-12 px-8">
                <div className="space-y-3">
                    <div className="h-20 w-20 rounded-2xl bg-muted ring-4 ring-background" />
                    <div className="h-8 w-48 bg-muted rounded-md" />
                    <div className="h-5 w-24 bg-muted rounded-md" />
                </div>
                <div className="h-10 w-28 bg-muted rounded-md mb-2" />
            </CardHeader>
            <CardContent className="p-8 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-20 bg-muted/50 rounded-xl border border-muted" />
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-dashed">
                    <div className="h-24 bg-muted/50 rounded-xl" />
                    <div className="h-24 bg-muted/50 rounded-xl" />
                </div>
            </CardContent>
        </Card>
    );
}