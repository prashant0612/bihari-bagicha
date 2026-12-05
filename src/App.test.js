import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Bihari Bagicha storefront', () => {
  render(<App />);
  expect(screen.getAllByText(/Bihari/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/taste of home/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Parwal/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Shahi Litchi/i).length).toBeGreaterThan(0);
});
