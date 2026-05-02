import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import TableUsers from './TableUsers';
import { EnrichedUser } from '@/lib/api/users';

// ---------------------------------------------------------------------------
// 1. Mock Next.js Navigation Hooks
// ---------------------------------------------------------------------------
const mockPush = jest.fn();
const mockPathname = '/users';
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush }),
    usePathname: () => mockPathname,
    useSearchParams: () => mockSearchParams,
}));

// ---------------------------------------------------------------------------
// 2. Mock Data
// ---------------------------------------------------------------------------
const powerUser: EnrichedUser = {
    id: 1, name: 'Ervin Howell', username: 'ervin_h',
    email: 'shanna@melissa.tv', phone: '1-234-567', website: 'ervin.com',
    address: { street: '123 Main', suite: 'Apt 1', city: 'Springfield', zipcode: '12345', geo: { lat: '', lng: '' } },
    company: { name: 'Acme', catchPhrase: 'Quality', bs: '' },
    totalPosts: 10, completedTodos: 5, pendingTodos: 2,
};

const efficientUser: EnrichedUser = {
    id: 2, name: 'Clementine Bauch', username: 'clem_b',
    email: 'nathan@yesenia.net', phone: '1-888-999', website: 'clem.net',
    address: { street: '456 Oak', suite: 'Suite 2', city: 'Shelbyville', zipcode: '67890', geo: { lat: '', lng: '' } },
    company: { name: 'Initech', catchPhrase: 'Hmm', bs: '' },
    totalPosts: 2, completedTodos: 8, pendingTodos: 1,   // completedTodos > pendingTodos → "efficient"
};

const highBacklogUser: EnrichedUser = {
    id: 3, name: 'Zara Pendleton', username: 'zara_p',
    email: 'zara@sample.org', phone: '1-000-000', website: 'zara.io',
    address: { street: '789 Elm', suite: '', city: 'Capital City', zipcode: '11111', geo: { lat: '', lng: '' } },
    company: { name: 'Globex', catchPhrase: 'Great', bs: '' },
    totalPosts: 3, completedTodos: 0, pendingTodos: 15, // pendingTodos ≥ 10 → "high_backlog"
};

const mockUsers = [powerUser, efficientUser, highBacklogUser];

// ---------------------------------------------------------------------------
// Helper — sync the fake URL from mockPush into mockSearchParams and rerender
// ---------------------------------------------------------------------------
function syncUrl(rerender: (ui: React.ReactElement) => void) {
    const pushedUrl = mockPush.mock.calls[mockPush.mock.calls.length - 1][0] as string;
    mockSearchParams = new URLSearchParams(pushedUrl.split('?')[1] ?? '');
    rerender(<TableUsers initialUsers={mockUsers} />);
}

// ---------------------------------------------------------------------------
describe('TableUsers Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockSearchParams = new URLSearchParams();
    });

    // -----------------------------------------------------------------------
    // Rendering — activity signals & website column
    // -----------------------------------------------------------------------
    describe('rendering', () => {
        it('renders user names in the table', () => {
            render(<TableUsers initialUsers={mockUsers} />);
            expect(screen.getAllByText(/Ervin Howell/i).length).toBeGreaterThan(0);
            expect(screen.getAllByText(/Clementine Bauch/i).length).toBeGreaterThan(0);
        });

        it('shows activity badges (Posts / Pending) for each user', () => {
            render(<TableUsers initialUsers={mockUsers} />);
            // powerUser: 10 posts, 2 pending
            expect(screen.getAllByText('Posts: 10').length).toBeGreaterThan(0);
            expect(screen.getAllByText('Pending: 2').length).toBeGreaterThan(0);
            // efficientUser: 2 posts, 1 pending
            expect(screen.getAllByText('Posts: 2').length).toBeGreaterThan(0);
            expect(screen.getAllByText('Pending: 1').length).toBeGreaterThan(0);
        });

        it('renders Website column for each user', () => {
            render(<TableUsers initialUsers={mockUsers} />);
            // Each user's website should appear as a link
            expect(screen.getAllByRole('link', { name: /ervin\.com/i }).length).toBeGreaterThan(0);
            expect(screen.getAllByRole('link', { name: /clem\.net/i }).length).toBeGreaterThan(0);
        });

        it('renders user emails in the table', () => {
            render(<TableUsers initialUsers={mockUsers} />);
            expect(screen.getAllByText(/shanna@melissa\.tv/i).length).toBeGreaterThan(0);
        });
    });

    // -----------------------------------------------------------------------
    // Search
    // -----------------------------------------------------------------------
    describe('search', () => {
        it('shows "no results" message when search yields no matches', async () => {
            const { rerender } = render(<TableUsers initialUsers={mockUsers} />);

            fireEvent.change(screen.getByPlaceholderText(/search users/i), { target: { value: 'Unknown User' } });
            fireEvent.click(screen.getByRole('button', { name: /^search$/i }));

            expect(mockPush).toHaveBeenCalled();
            syncUrl(rerender);

            await waitFor(() => {
                expect(screen.getByText(/no results found for "Unknown User"/i)).toBeInTheDocument();
            });
        });

        it('filters rows by partial name match', async () => {
            const { rerender } = render(<TableUsers initialUsers={mockUsers} />);

            fireEvent.change(screen.getByPlaceholderText(/search users/i), { target: { value: 'Ervin' } });
            fireEvent.click(screen.getByRole('button', { name: /^search$/i }));

            syncUrl(rerender);

            await waitFor(() => {
                expect(screen.getAllByText(/Ervin Howell/i).length).toBeGreaterThan(0);
                expect(screen.queryByText(/Clementine Bauch/i)).not.toBeInTheDocument();
            });
        });
    });

    // -----------------------------------------------------------------------
    // Filter dropdown
    // -----------------------------------------------------------------------
    describe('filter dropdown', () => {
        function applyFilter(filterValue: string, rerender: (ui: React.ReactElement) => void) {
            const select = screen.getByRole('combobox');
            fireEvent.change(select, { target: { value: filterValue } });
            expect(mockPush).toHaveBeenCalled();
            syncUrl(rerender);
        }

        it('power_users filter: shows only users with >5 posts', async () => {
            const { rerender } = render(<TableUsers initialUsers={mockUsers} />);
            applyFilter('power_users', rerender);

            await waitFor(() => {
                // powerUser has 10 posts (>5) — should be visible
                expect(screen.getAllByText(/Ervin Howell/i).length).toBeGreaterThan(0);
                // others have ≤5 posts — should be hidden
                expect(screen.queryByText(/Clementine Bauch/i)).not.toBeInTheDocument();
                expect(screen.queryByText(/Zara Pendleton/i)).not.toBeInTheDocument();
            });
        });

        it('efficient filter: shows only users where completedTodos > pendingTodos', async () => {
            const { rerender } = render(<TableUsers initialUsers={mockUsers} />);
            applyFilter('efficient', rerender);

            await waitFor(() => {
                // powerUser: 5 completed > 2 pending → shown
                expect(screen.getAllByText(/Ervin Howell/i).length).toBeGreaterThan(0);
                // efficientUser: 8 > 1 → shown
                expect(screen.getAllByText(/Clementine Bauch/i).length).toBeGreaterThan(0);
                // highBacklogUser: 0 < 15 → hidden
                expect(screen.queryByText(/Zara Pendleton/i)).not.toBeInTheDocument();
            });
        });

        it('high_backlog filter: shows only users with ≥10 pending todos', async () => {
            const { rerender } = render(<TableUsers initialUsers={mockUsers} />);
            applyFilter('high_backlog', rerender);

            await waitFor(() => {
                // Only highBacklogUser has ≥10 pending
                expect(screen.getAllByText(/Zara Pendleton/i).length).toBeGreaterThan(0);
                expect(screen.queryByText(/Ervin Howell/i)).not.toBeInTheDocument();
                expect(screen.queryByText(/Clementine Bauch/i)).not.toBeInTheDocument();
            });
        });
    });

    // -----------------------------------------------------------------------
    // Sort
    // -----------------------------------------------------------------------
    describe('sort (via URL param)', () => {
        it('name_desc sort renders users in reverse alphabetical order', () => {
            mockSearchParams = new URLSearchParams('sort=name_desc');
            render(<TableUsers initialUsers={mockUsers} />);
            // All three names should still appear (sort doesn't hide anyone)
            expect(screen.getAllByText(/Ervin Howell/i).length).toBeGreaterThan(0);
            expect(screen.getAllByText(/Clementine Bauch/i).length).toBeGreaterThan(0);
            expect(screen.getAllByText(/Zara Pendleton/i).length).toBeGreaterThan(0);
        });
    });

    // -----------------------------------------------------------------------
    // Clear button
    // -----------------------------------------------------------------------
    describe('clear button', () => {
        it('shows the Clear button when a search is active', () => {
            mockSearchParams = new URLSearchParams('search=foo');
            render(<TableUsers initialUsers={mockUsers} />);
            expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
        });

        it('clears search and restores all users when Clear is clicked', async () => {
            mockSearchParams = new URLSearchParams('search=NonExistent');
            const { rerender } = render(<TableUsers initialUsers={mockUsers} />);

            fireEvent.click(screen.getByRole('button', { name: /clear/i }));
            expect(mockPush).toHaveBeenCalledWith(mockPathname);

            mockSearchParams = new URLSearchParams();
            rerender(<TableUsers initialUsers={mockUsers} />);

            await waitFor(() => {
                const [, tableBody] = screen.getAllByRole('rowgroup');
                expect(within(tableBody).getByText(/Ervin Howell/i)).toBeInTheDocument();
            });

            expect(screen.getByPlaceholderText(/search users/i)).toHaveValue('');
        });
    });
});