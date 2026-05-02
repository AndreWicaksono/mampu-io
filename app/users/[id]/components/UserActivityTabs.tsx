"use client"

import { useState } from "react"

import { Post, Todo } from "@/lib/api/users"

interface UserActivityTabsProps {
    posts: Post[]
    todos: Todo[]
}

export default function UserActivityTabs({ posts, todos }: UserActivityTabsProps) {
    const [activeTab, setActiveTab] = useState<"posts" | "todos">("posts")

    return (
        <div className="space-y-6">
            {/* Tab Navigation */}
            <div className="flex border-b border-border">
                <button
                    onClick={() => setActiveTab("posts")}
                    className={`px-6 py-3 text-sm font-semibold transition-colors relative ${activeTab === "posts"
                        ? "text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                >
                    Posts ({posts.length})
                </button>
                <button
                    onClick={() => setActiveTab("todos")}
                    className={`px-6 py-3 text-sm font-semibold transition-colors relative ${activeTab === "todos"
                        ? "text-primary border-b-2 border-primary"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                >
                    Tasks ({todos.length})
                </button>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
                {activeTab === "posts" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {posts.map((post) => (
                            <div
                                key={post.id}
                                className="p-5 border border-border rounded-xl bg-card hover:shadow-md transition-shadow"
                            >
                                <h3 className="font-bold text-lg mb-2 capitalize leading-snug">
                                    {post.title}
                                </h3>
                                <p className="text-muted-foreground text-sm line-clamp-3">
                                    {post.body}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="max-w-2xl border border-border rounded-xl divide-y divide-border overflow-hidden">
                        {todos.map((todo) => (
                            <div
                                key={todo.id}
                                className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors"
                            >
                                <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${todo.completed
                                    ? "bg-green-500 border-green-500"
                                    : "border-muted-foreground/30"
                                    }`}>
                                    {todo.completed && (
                                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                                <span className={`text-sm ${todo.completed ? "line-through text-muted-foreground" : "text-foreground font-medium"}`}>
                                    {todo.title}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}