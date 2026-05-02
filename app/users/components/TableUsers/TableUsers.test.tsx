import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import TableUsers from './TableUsers';
import { EnrichedUser } from '@/lib/api/users';

// 1. Mock Next.js Navigation Hooks
const mockPush = jest.fn();
const mockPathname = '/users';
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
    usePathname: () => mockPathname,
    useSearchParams: () => mockSearchParams,
}));

// 2. Complete Mock Data
const mockUsers = [
    {
        id: 1,
        name: 'Ervin Howell',
        email: 'shanna@melissa.tv',
        username: 'ervin_h',
        phone: '1-234-567',
        website: 'ervin.com',
        address: { street: '', suite: '', city: '', zipcode: '', geo: { lat: '', lng: '' } },
        company: { name: '', catchPhrase: '', bs: '' },
        totalPosts: 10,
        completedTodos: 5,
        pendingTodos: 2,
    },
    {
        id: 2,
        name: 'Clementine Bauch',
        email: 'nathan@yesenia.net',
        username: 'clem_b',
        phone: '1-888-999',
        website: 'clem.net',
        address: { street: '', suite: '', city: '', zipcode: '', geo: { lat: '', lng: '' } },
        company: { name: '', catchPhrase: '', bs: '' },
        totalPosts: 2,
        completedTodos: 1,
        pendingTodos: 1,
    }
] as EnrichedUser[];

describe('TableUsers Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockSearchParams = new URLSearchParams();
    });

    it('should show "no results" message when search yields no matches', async () => {
        const { rerender } = render(<TableUsers initialUsers={mockUsers} />);

        const input = screen.getByPlaceholderText(/search users/i);
        const searchButton = screen.getByRole('button', { name: /search/i });

        fireEvent.change(input, { target: { value: 'Unknown User' } });
        fireEvent.click(searchButton);

        // router.push() is mocked and doesn't actually update the Next.js router,
        // so we manually sync mockSearchParams from what push was called with,
        // then rerender so the component picks up the new searchParamValue.
        expect(mockPush).toHaveBeenCalled();
        const pushedUrl = mockPush.mock.calls[0][0] as string;
        mockSearchParams = new URLSearchParams(pushedUrl.split('?')[1] ?? '');
        rerender(<TableUsers initialUsers={mockUsers} />);

        await waitFor(() => {
            expect(screen.getByText(/no results found for "Unknown User"/i)).toBeInTheDocument();
        });
    });

    it('should clear results and show all users when "Clear" is clicked', async () => {
        mockSearchParams = new URLSearchParams('search=NonExistent');

        const { rerender } = render(<TableUsers initialUsers={mockUsers} />);

        const clearButton = screen.getByRole('button', { name: /clear/i });
        fireEvent.click(clearButton);

        expect(mockPush).toHaveBeenCalledWith(mockPathname);

        // Simulate the URL update from router.push('/users') — clears all params.
        mockSearchParams = new URLSearchParams();
        rerender(<TableUsers initialUsers={mockUsers} />);

        await waitFor(() => {
            // Both <thead> and <tbody> map to the "rowgroup" ARIA role, so
            // getAllByRole returns [thead, tbody]. We pick index [1] for <tbody>.
            const [, tableBody] = screen.getAllByRole('rowgroup');
            const userRow = within(tableBody).getByText(/Ervin Howell/i);
            expect(userRow).toBeInTheDocument();
        });

        const input = screen.getByPlaceholderText(/search users/i);
        expect(input).toHaveValue('');
    });
});