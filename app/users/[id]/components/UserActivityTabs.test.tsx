import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import UserActivityTabs from "./UserActivityTabs"

const mockPosts = [{ id: 1, userId: 1, title: "Test Post", body: "Test Content" }];
const mockTodos = [{ id: 1, userId: 1, title: "Test Todo", completed: true }];

describe("UserActivityTabs", () => {
    it("switches between Posts and Tasks tabs", async () => {
        render(<UserActivityTabs posts={mockPosts} todos={mockTodos} />);

        // Default should be posts
        expect(screen.getByText("Test Post")).toBeInTheDocument();

        // Click Tasks tab
        const tasksTab = screen.getByRole("button", { name: /tasks/i });
        await userEvent.click(tasksTab);

        expect(screen.getByText("Test Todo")).toBeInTheDocument();
        expect(screen.queryByText("Test Post")).not.toBeInTheDocument();
    });
});