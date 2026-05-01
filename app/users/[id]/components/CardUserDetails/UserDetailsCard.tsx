"use client"

import Link from "next/link";

import {
    ArrowLeft, Mail, Phone, Globe,
    Building2, MapPin, User as UserIcon, ExternalLink
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { User } from "@/lib/api/users";

interface UserDetailsCardProps {
    user: User;
}

export default function UserDetailsCard({ user }: UserDetailsCardProps) {
    return (
        <Card className="max-w-3xl mx-auto overflow-hidden rounded-3xl border-none shadow-2xl bg-card">
            <CardHeader className="bg-primary p-8 text-primary-foreground relative space-y-0">
                <div className="absolute top-6 right-6">
                    <Button variant="secondary" size="sm" asChild className="rounded-full font-sans">
                        <Link href="/users">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to list
                        </Link>
                    </Button>
                </div>

                <div className="flex items-center gap-6">
                    <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur-md">
                        <UserIcon className="h-10 w-10 text-white" />
                    </div>
                    <div className="font-sans">
                        <h2 className="text-3xl font-black tracking-tight">{user.name}</h2>
                        <p className="text-primary-foreground/60 font-mono text-lg">@{user.username}</p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="px-8 pt-10 pb-12 space-y-12 bg-card font-sans">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col rounded-2xl border border-blue-100 bg-blue-50/40 p-5 dark:border-blue-900/30 dark:bg-blue-950/20">
                        <Mail className="mb-3 h-5 w-5 text-blue-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Email</span>
                        <span className="truncate text-sm font-bold text-foreground">{user.email}</span>
                    </div>

                    <div className="flex flex-col rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5 dark:border-emerald-900/30 dark:bg-emerald-950/20">
                        <Phone className="mb-3 h-5 w-5 text-emerald-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Phone</span>
                        <span className="text-sm font-bold text-foreground">{user.phone}</span>
                    </div>

                    <div className="flex flex-col rounded-2xl border border-purple-100 bg-purple-50/40 p-5 dark:border-purple-900/30 dark:bg-purple-950/20">
                        <Globe className="mb-3 h-5 w-5 text-purple-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">Website</span>
                        <a href={`https://${user.website}`} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-sm font-bold text-purple-600 hover:underline">
                            {user.website} <ExternalLink className="h-3 w-3" />
                        </a>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-dashed border-border">
                    <div className="flex items-start gap-5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <Building2 className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-xs font-black uppercase tracking-tighter text-muted-foreground">Company</h3>
                            <p className="text-xl font-bold text-foreground leading-tight">{user.company.name}</p>
                            <p className="text-sm text-muted-foreground italic border-l-2 border-muted pl-3">
                                "{user.company.catchPhrase}"
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <MapPin className="h-6 w-6" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-xs font-black uppercase tracking-tighter text-muted-foreground">Location</h3>
                            <p className="text-xl font-bold text-foreground leading-tight">{user.address.city}</p>
                            <div className="text-sm text-muted-foreground">
                                <p>{user.address.street}, {user.address.suite}</p>
                                <p className="mt-1 inline-block rounded bg-muted/50 px-2 py-0.5 text-xs font-mono">
                                    {user.address.zipcode}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}