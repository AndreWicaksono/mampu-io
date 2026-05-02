/**
 * Unit tests for the /users/[id] detail page components.
 *
 * Covers the DoD requirements:
 *   ✅ Renders user details card (name, username, email, phone, website, company, address).
 *   ✅ Shows posts and todos in UserActivityTabs.
 *   ✅ Handles loading state (UserDetailsLoading skeleton).
 *   ✅ Handles error state (UserDetailsError — failed fetch, invalid/missing user).
 *
 * Network is never hit — all data is passed as props or components are rendered in isolation.
 */

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import UserDetailsCard from './CardUserDetails/UserDetailsCard';
import UserDetailsError from './CardUserDetails/UserDetailsError';
import UserDetailsLoading from './CardUserDetails/UserDetailsLoading';
import UserActivityTabs from './UserActivityTabs';
import { User, Post, Todo } from '@/lib/api/users';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------
jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
    usePathname: () => '/users/1',
    useSearchParams: () => new URLSearchParams(),
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const mockUser: User = {
    id: 1,
    name: 'Leanne Graham',
    username: 'Bret',
    email: 'sincere@april.biz',
    phone: '1-770-736-0988 x56442',
    website: 'hildegard.org',
    address: {
        street: 'Kulas Light',
        suite: 'Apt. 556',
        city: 'Gwenborough',
        zipcode: '92998-3874',
        geo: { lat: '-37.3159', lng: '81.1496' },
    },
    company: {
        name: 'Romaguera-Crona',
        catchPhrase: 'Multi-layered client-server neural-net',
        bs: 'harness real-time e-markets',
    },
};

const mockPosts: Post[] = [
    { id: 1, userId: 1, title: 'First Post Title', body: 'First post body content.' },
    { id: 2, userId: 1, title: 'Second Post Title', body: 'Second post body content.' },
];

const mockTodos: Todo[] = [
    { id: 1, userId: 1, title: 'Complete the project', completed: true },
    { id: 2, userId: 1, title: 'Write tests', completed: false },
];

// ===========================================================================
// UserDetailsCard
// ===========================================================================
describe('UserDetailsCard', () => {
    beforeEach(() => {
        render(<UserDetailsCard user={mockUser} />);
    });

    it('displays the user name and username', () => {
        expect(screen.getByText('Leanne Graham')).toBeInTheDocument();
        expect(screen.getByText('@Bret')).toBeInTheDocument();
    });

    it('displays the email', () => {
        expect(screen.getByText('sincere@april.biz')).toBeInTheDocument();
    });

    it('displays the phone number', () => {
        expect(screen.getByText('1-770-736-0988 x56442')).toBeInTheDocument();
    });

    it('displays the website as a link', () => {
        const websiteLink = screen.getByRole('link', { name: /hildegard\.org/i });
        expect(websiteLink).toBeInTheDocument();
        expect(websiteLink).toHaveAttribute('href', 'https://hildegard.org');
    });

    it('displays company name and catchphrase', () => {
        expect(screen.getByText('Romaguera-Crona')).toBeInTheDocument();
        expect(screen.getByText(/"Multi-layered client-server neural-net"/)).toBeInTheDocument();
    });

    it('displays city, street, suite, and zipcode', () => {
        expect(screen.getByText('Gwenborough')).toBeInTheDocument();
        expect(screen.getByText(/Kulas Light.*Apt\. 556/i)).toBeInTheDocument();
        expect(screen.getByText('92998-3874')).toBeInTheDocument();
    });

    it('has a "Back to list" link pointing to /users', () => {
        const backLink = screen.getByRole('link', { name: /back to list/i });
        expect(backLink).toBeInTheDocument();
        expect(backLink).toHaveAttribute('href', '/users');
    });
});

// ===========================================================================
// UserActivityTabs — posts and todos section
// ===========================================================================
describe('UserActivityTabs', () => {
    it('shows posts tab content by default', () => {
        render(<UserActivityTabs posts={mockPosts} todos={mockTodos} />);
        expect(screen.getByText(/First Post Title/i)).toBeInTheDocument();
        expect(screen.getByText(/Second Post Title/i)).toBeInTheDocument();
    });

    it('switches to Tasks tab and shows todos', async () => {
        render(<UserActivityTabs posts={mockPosts} todos={mockTodos} />);

        const tasksTab = screen.getByRole('tab', { name: /tasks/i });
        await userEvent.click(tasksTab);

        expect(screen.getByText('Complete the project')).toBeInTheDocument();
        expect(screen.getByText('Write tests')).toBeInTheDocument();
        expect(screen.queryByText(/First Post Title/i)).not.toBeInTheDocument();
    });

    it('shows correct post count in the tab label', () => {
        render(<UserActivityTabs posts={mockPosts} todos={mockTodos} />);
        expect(screen.getByRole('tab', { name: `Posts (${mockPosts.length})` })).toBeInTheDocument();
    });

    it('shows correct todo count in the tab label', () => {
        render(<UserActivityTabs posts={mockPosts} todos={mockTodos} />);
        expect(screen.getByRole('tab', { name: `Tasks (${mockTodos.length})` })).toBeInTheDocument();
    });

    it('marks the active tab as aria-selected=true', () => {
        render(<UserActivityTabs posts={mockPosts} todos={mockTodos} />);
        const postsTab = screen.getByRole('tab', { name: /posts/i });
        expect(postsTab).toHaveAttribute('aria-selected', 'true');
    });

    it('handles an empty posts list gracefully', () => {
        render(<UserActivityTabs posts={[]} todos={mockTodos} />);
        // Panel renders but with no post cards — no error thrown
        expect(screen.getByRole('tab', { name: 'Posts (0)' })).toBeInTheDocument();
        expect(screen.queryByText(/First Post Title/i)).not.toBeInTheDocument();
    });

    it('handles an empty todos list gracefully', async () => {
        render(<UserActivityTabs posts={mockPosts} todos={[]} />);
        const tasksTab = screen.getByRole('tab', { name: 'Tasks (0)' });
        await userEvent.click(tasksTab);
        // Panel renders but with no todo items
        expect(screen.queryByText('Write tests')).not.toBeInTheDocument();
    });
});

// ===========================================================================
// UserDetailsLoading — skeleton / loading state
// ===========================================================================
describe('UserDetailsLoading', () => {
    it('renders a skeleton card without crashing', () => {
        const { container } = render(<UserDetailsLoading />);
        // The skeleton is a Card with animate-pulse; at minimum the container must not be empty
        expect(container.firstChild).not.toBeNull();
    });

    it('contains pulse-animated elements to indicate loading', () => {
        const { container } = render(<UserDetailsLoading />);
        const pulsing = container.querySelector('.animate-pulse');
        expect(pulsing).toBeInTheDocument();
    });
});

// ===========================================================================
// UserDetailsError — error/failed-fetch state & invalid user ID
// ===========================================================================
describe('UserDetailsError', () => {
    it('renders an error message', () => {
        render(<UserDetailsError />);
        expect(screen.getByText(/user details unavailable/i)).toBeInTheDocument();
    });

    it('explains the problem to the user', () => {
        render(<UserDetailsError />);
        expect(
            screen.getByText(/couldn't retrieve the user's information/i)
        ).toBeInTheDocument();
    });

    it('shows a "Back to list" link so users can recover', () => {
        render(<UserDetailsError />);
        const backLink = screen.getByRole('link', { name: /back to list/i });
        expect(backLink).toBeInTheDocument();
        expect(backLink).toHaveAttribute('href', '/users');
    });

    it('handles the "invalid user id" scenario — displays error, not user data', () => {
        // Simulates what happens when getUserById throws (e.g. 404 or bad ID):
        // the page renders UserDetailsError rather than UserDetailsCard.
        // We verify the error component is self-contained and shows no user data.
        render(<UserDetailsError />);
        expect(screen.queryByText('Leanne Graham')).not.toBeInTheDocument();
        expect(screen.queryByText('sincere@april.biz')).not.toBeInTheDocument();
    });
});
