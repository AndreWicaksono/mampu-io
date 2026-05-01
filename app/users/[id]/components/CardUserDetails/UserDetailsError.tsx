import Link from "next/link";

import { AlertCircle, ArrowLeft } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function UserDetailsError() {
    return (
        <div className="max-w-3xl mx-auto py-8">
            <Alert variant="destructive" className="flex flex-col items-center justify-center p-8 text-center border-dashed border-2">
                <AlertCircle className="h-10 w-10 mb-4" />
                <AlertTitle className="text-xl font-bold mb-2">User details unavailable</AlertTitle>
                <AlertDescription className="text-base text-muted-foreground mb-6 max-w-md">
                    We couldn't retrieve the user's information. This might be due to a network issue or an invalid user ID.
                </AlertDescription>
                <Button variant="outline" asChild size="lg">
                    <Link href="/users" className="flex items-center gap-2">
                        <ArrowLeft className="h-4 w-4" /> Back to list
                    </Link>
                </Button>
            </Alert>
        </div>
    );
}