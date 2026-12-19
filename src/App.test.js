import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Bihari Bagicha storefront', () => {
  render(<App />);
  expect(screen.getAllByText(/Bihari/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/taste of home/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Parwal/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Shahi Litchi/i).length).toBeGreaterThan(0);
});

test('opens the demo dashboard directly at /admin', () => {
  window.history.replaceState(null, '', '/admin');

  try {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Recent orders' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View storefront' })).toHaveAttribute('href', '/');
  } finally {
    window.history.replaceState(null, '', '/');
  }
});
