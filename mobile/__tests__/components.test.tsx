/// <reference types="jest" />

import { fireEvent, render } from '@testing-library/react-native';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import { UserCard } from '@/features/users/components/UserCard';
import { User } from '@/features/users/types/user.types';
import { ApiClientError } from '@/types/api';

const sampleUser: User = {
  id: '65f1a2b3c4d5e6f7a8b9c0d1',
  name: 'Alice Johnson',
  email: 'alice@example.com',
  phone: '+1 555-0100',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('Mobile UI Components', () => {
  it('renders UserCard details and triggers view, edit, delete callbacks', async () => {
    const onView = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    const { getByText, getByLabelText } = await render(
      <ThemeProvider>
        <UserCard
          user={sampleUser}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </ThemeProvider>,
    );

    expect(getByText('Alice Johnson')).toBeTruthy();
    expect(getByText('alice@example.com')).toBeTruthy();
    expect(getByText('+1 555-0100')).toBeTruthy();
    expect(getByText('Admin')).toBeTruthy();
    expect(getByText('Active')).toBeTruthy();

    await fireEvent.press(getByLabelText('View details for Alice Johnson'));
    expect(onView).toHaveBeenCalledWith(sampleUser);

    await fireEvent.press(getByLabelText('Edit Alice Johnson'));
    expect(onEdit).toHaveBeenCalledWith(sampleUser);

    await fireEvent.press(getByLabelText('Delete Alice Johnson'));
    expect(onDelete).toHaveBeenCalledWith(sampleUser);
  });

  it('renders ErrorState and triggers retry callback', async () => {
    const onRetry = jest.fn();
    const networkErr = new ApiClientError({
      kind: 'NETWORK_ERROR',
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the backend server.',
      isRetryable: true,
    });

    const { getByText, getByRole } = await render(
      <ThemeProvider>
        <ErrorState error={networkErr} onRetry={onRetry} />
      </ThemeProvider>,
    );

    expect(getByText('Connection interrupted')).toBeTruthy();
    expect(getByText('Unable to reach the backend server.')).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Try Again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState title and description', async () => {
    const { getByText } = await render(
      <ThemeProvider>
        <EmptyState
          title="No matching users"
          description="Try clearing your search filters."
        />
      </ThemeProvider>,
    );

    expect(getByText('No matching users')).toBeTruthy();
    expect(getByText('Try clearing your search filters.')).toBeTruthy();
  });
});
