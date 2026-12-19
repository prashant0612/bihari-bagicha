import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  document.body.style.overflow = '';
});

function openPage(path) {
  window.history.replaceState(null, '', path);
  return render(<App />);
}

test('renders Bihari Bagicha storefront', () => {
  render(<App />);
  expect(screen.getAllByText(/Bihari/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/taste of home/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Parwal/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Shahi Litchi/i).length).toBeGreaterThan(0);
});

test('opens the demo dashboard directly at /admin', () => {
  openPage('/admin');

  expect(screen.getByRole('heading', { name: 'Admin dashboard' })).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Recent orders' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View storefront' })).toHaveAttribute('href', '/');
});

test('an approved seller can have a demo submission published to the storefront', () => {
  const sellerPage = openPage('/admin/sellers');
  fireEvent.click(screen.getByRole('button', { name: /Mithila Harvest/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Approve seller' }));
  expect(screen.getByRole('status')).toHaveTextContent('Approved');
  sellerPage.unmount();

  const productsPage = openPage('/admin/products');
  fireEvent.click(screen.getByRole('button', { name: /Roasted Mithila Makhana/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Approve product' }));
  expect(screen.getByRole('status')).toHaveTextContent('Live');
  productsPage.unmount();

  openPage('/');
  expect(screen.getAllByText('Roasted Mithila Makhana').length).toBeGreaterThan(0);
});

test('seller rejection requires and saves a reason', () => {
  openPage('/admin/sellers');
  fireEvent.click(screen.getByRole('button', { name: /Patna Fresh Farms/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Reject seller' }));
  expect(screen.getByRole('button', { name: 'Save decision' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Rejection reason'), { target: { value: 'Address proof is incomplete' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save decision' }));
  expect(screen.getByRole('status')).toHaveTextContent('Rejected — Address proof is incomplete');
});

test('an updated order status appears in the buyer order history', () => {
  localStorage.setItem('bb-orders', JSON.stringify([{
    id: 'BB123456',
    date: '19 Dec 2026',
    eta: 'Today',
    items: [{ id: 'parwal', name: 'Parwal', qty: 1, price: 80 }],
    customer: { name: 'Demo Buyer', address: 'Demo Address', area: 'HSR Layout', payment: 'Cash on Delivery' },
    total: 129,
    status: 'Packed',
  }]));

  const admin = openPage('/admin/orders');
  fireEvent.click(screen.getByRole('button', { name: /BB123456/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mark as shipped' }));
  expect(screen.getByRole('status')).toHaveTextContent('Shipped');
  admin.unmount();

  openPage('/');
  fireEvent.click(screen.getByRole('button', { name: 'My orders' }));
  expect(screen.getByText('Shipped')).toBeInTheDocument();
  expect(screen.getByText('On the way')).toHaveAttribute('aria-current', 'step');
});

test('saved delivery settings apply to storefront checkout', () => {
  const admin = openPage('/admin/settings');
  fireEvent.change(screen.getByLabelText('Delivery fee (₹)'), { target: { value: '69' } });
  fireEvent.change(screen.getByLabelText('Free-delivery threshold (₹)'), { target: { value: '699' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save settings' }));
  expect(screen.getByRole('status')).toHaveTextContent('Delivery settings saved.');
  admin.unmount();

  localStorage.setItem('bb-cart', JSON.stringify([{ id: 'parwal', qty: 1 }]));
  openPage('/');
  expect(screen.getAllByText('Free delivery on orders of ₹699 or more').length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole('button', { name: 'Open cart' }));
  fireEvent.click(screen.getByRole('button', { name: 'Proceed to Checkout' }));
  const summary = screen.getByRole('heading', { name: /Order summary/ }).closest('aside');
  expect(within(summary).getByText('₹69')).toBeInTheDocument();
});
