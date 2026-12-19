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

test('a new shop goes from application to listing, checkout, delivery, and demo refund', () => {
  const sellerSignup = openPage('/seller');
  fireEvent.click(screen.getByText('Apply as a seller'));
  fireEvent.change(screen.getByLabelText('Shop name'), { target: { value: 'Demo Orchard' } });
  fireEvent.change(screen.getByLabelText('Owner name'), { target: { value: 'Demo Owner' } });
  fireEvent.change(screen.getByLabelText('Shop location'), { target: { value: 'Patna, Bihar' } });
  fireEvent.click(screen.getByRole('checkbox', { name: /sample KYC/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));
  expect(screen.getByRole('status')).toHaveTextContent('Application submitted for admin review');
  sellerSignup.unmount();

  const sellerReview = openPage('/moderator/sellers');
  fireEvent.click(screen.getByRole('button', { name: /Demo Orchard/ }));
  expect(screen.queryByRole('button', { name: 'Block seller' })).not.toBeInTheDocument();
  expect(screen.queryByText('KYC documents (demo)')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Approve seller' }));
  sellerReview.unmount();

  const sellerListing = openPage('/seller');
  fireEvent.change(screen.getByLabelText('Product name'), { target: { value: 'Demo Orchard Guava' } });
  fireEvent.change(screen.getByLabelText(/Unit/), { target: { value: '500 g' } });
  fireEvent.change(screen.getByLabelText('Price (₹)'), { target: { value: '90' } });
  fireEvent.change(screen.getByLabelText('MRP (₹)'), { target: { value: '100' } });
  fireEvent.change(screen.getByLabelText('Starting stock'), { target: { value: '1' } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Fresh demo guavas.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit listing' }));
  expect(screen.getByRole('status')).toHaveTextContent('submitted for review');
  sellerListing.unmount();

  const productReview = openPage('/admin/products');
  fireEvent.click(screen.getByRole('button', { name: /Demo Orchard Guava/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Approve product' }));
  productReview.unmount();

  const store = openPage('/');
  const card = screen.getByRole('heading', { name: 'Demo Orchard Guava' }).closest('article');
  fireEvent.click(within(card).getByRole('button', { name: 'Add to Cart' }));
  fireEvent.click(screen.getByRole('button', { name: 'Open cart' }));
  fireEvent.click(screen.getByRole('button', { name: 'Proceed to Checkout' }));
  fireEvent.change(screen.getByPlaceholderText('e.g. Ramesh Kumar'), { target: { value: 'Demo Buyer' } });
  fireEvent.change(screen.getByPlaceholderText('98765 43210'), { target: { value: '9876543210' } });
  fireEvent.change(screen.getByPlaceholderText(/Flat\/house number/), { target: { value: 'Flat 2, Demo Building' } });
  fireEvent.click(screen.getByRole('button', { name: /Place Order/ }));
  expect(screen.getByRole('heading', { name: 'Thank you, Demo' })).toBeInTheDocument();
  store.unmount();

  const sellerOrders = openPage('/seller');
  expect(screen.getByLabelText(/Available stock for Demo Orchard Guava/)).toHaveValue(0);
  for (const status of ['packed', 'shipped', 'out for delivery', 'delivered']) {
    fireEvent.click(screen.getByRole('button', { name: `Mark as ${status}` }));
  }
  fireEvent.change(screen.getByLabelText('Demo shop'), { target: { value: 'S104' } });
  expect(screen.getByText('Orders for this shop will appear here after checkout.')).toBeInTheDocument();
  sellerOrders.unmount();

  const returnForm = openPage('/');
  fireEvent.click(screen.getByRole('button', { name: 'My orders' }));
  expect(screen.getByText('Demo Orchard: Delivered')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Request a return' }));
  fireEvent.change(screen.getByLabelText('Return reason for this order'), { target: { value: 'Demo item arrived damaged.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit return request' }));
  expect(screen.getByRole('status')).toHaveTextContent('Requested');
  returnForm.unmount();

  const returnsPage = openPage('/admin/returns');
  fireEvent.click(screen.getByRole('button', { name: /Order #BB/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Approve return' }));
  fireEvent.click(screen.getByRole('button', { name: 'Record demo refund' }));
  expect(screen.getByRole('status')).toHaveTextContent('Refunded');
  returnsPage.unmount();

  openPage('/admin/notifications');
  expect(screen.getByText(/Return for order #BB.*refunded/)).toBeInTheDocument();
}, 15000);

test('records a demo payout once and shows it in seller earnings', () => {
  const settlements = openPage('/admin/settlements');
  fireEvent.click(screen.getByRole('button', { name: /BB1045/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Record demo payout' }));
  expect(screen.getByRole('status')).toHaveTextContent('Paid');
  expect(screen.queryByRole('button', { name: 'Record demo payout' })).not.toBeInTheDocument();
  settlements.unmount();

  openPage('/seller/earnings');
  expect(screen.getByRole('heading', { name: 'Order #BB1045' })).toBeInTheDocument();
  expect(screen.getByText('Paid')).toBeInTheDocument();
});

test('a seller advances only their items in a mixed order', () => {
  localStorage.setItem('bb-orders', JSON.stringify([{
    id: 'BBMIXED',
    date: '19 Dec 2026',
    eta: 'Today',
    status: 'Confirmed',
    total: 224,
    items: [
      { id: 'bhagalpur-guava', name: 'Bhagalpur Guava', sellerId: 'S104', qty: 1, price: 95 },
      { id: 'parwal', name: 'Parwal', qty: 1, price: 80 },
    ],
    customer: { name: 'Demo Buyer', address: 'Demo Address', area: 'HSR Layout', payment: 'Cash on Delivery' },
  }]));
  const seller = openPage('/seller');
  const sellerOrders = within(screen.getByRole('region', { name: 'My seller orders' }));
  expect(sellerOrders.getByText('Bhagalpur Guava × 1')).toBeInTheDocument();
  expect(sellerOrders.queryByText('Parwal × 1')).not.toBeInTheDocument();
  fireEvent.click(sellerOrders.getByRole('button', { name: 'Mark as packed' }));
  seller.unmount();

  openPage('/');
  fireEvent.click(screen.getByRole('button', { name: 'My orders' }));
  expect(screen.getByText('Bhagalpur Orchard: Packed')).toBeInTheDocument();
  expect(screen.getByText('Bihari Bagicha: Confirmed')).toBeInTheDocument();
});
