import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { CartProvider } from './CartContext';
import { accountRequest } from './account';

jest.mock('./account', () => ({ accountRequest: jest.fn() }));

test('opens the catalog, filters by name and saves a furniture piece', async () => {
  accountRequest.mockResolvedValue({ user: null });
  render(<CartProvider><App /></CartProvider>);
  expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search furniture' }), { target: { value: 'Garden' } });
  expect(screen.getByRole('heading', { name: 'Garden Table' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Bunk Bed' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Save item' }));
  fireEvent.click(screen.getByRole('link', { name: 'Saved items (1)' }));
  expect(screen.getByRole('heading', { name: 'Your shortlist' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Garden Table' })).toBeInTheDocument();
});
