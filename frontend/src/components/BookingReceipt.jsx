import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';

export const PRICE_PER_LITER = 100;

export const formatBookingId = (booking) => {
  const year = booking?.createdAt ? new Date(booking.createdAt).getFullYear() : new Date().getFullYear();
  return `GC-${year}-${String(booking?.id ?? 0).padStart(4, '0')}`;
};

const formatReceiptDate = (value) => {
  const d = value ? new Date(value) : new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' });
  return `${day}-${month}-${d.getFullYear()}`;
};

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

function Table({ head, rows }) {
  return (
    <table className="receipt-table">
      <thead>
        <tr>
          <th>{head[0]}</th>
          <th>{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <td>{k}</td>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Printable toddy booking receipt.
 * booking: { id, createdAt, customerName, customerPhone, quantity, pickupTime }
 * seller:  { name, village }
 */
export default function BookingReceipt({ booking, seller, onClose }) {
  useEffect(() => {
    document.body.classList.add('receipt-open');
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('receipt-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const quantity = Number(booking?.quantity) || 0;
  const total = quantity * PRICE_PER_LITER;

  const bookingRows = [
    ['Booking ID', formatBookingId(booking)],
    ['Booking Date', formatReceiptDate(booking?.createdAt)],
    ['Booking Status', 'Confirmed'],
    ['Customer Name', booking?.customerName || '—'],
    ['Customer Mobile', booking?.customerPhone || '—'],
    ['Seller Name', seller?.name || '—'],
    ['Seller Location', seller?.village || '—'],
  ];

  const orderRows = [
    ['Product', 'Fresh Toddy'],
    ['Quantity', `${quantity} ${quantity === 1 ? 'Litre' : 'Litres'}`],
    ['Pickup Time', booking?.pickupTime || '—'],
    ['Price per litre', inr(PRICE_PER_LITER)],
    ['Total Amount', inr(total)],
    ['Payment Status', 'Pending'],
  ];

  return createPortal(
    <div className="receipt-overlay" role="dialog" aria-modal="true" aria-label="Booking receipt">
      <div className="receipt-shell">
        <div className="receipt-actions">
          <button type="button" onClick={() => window.print()} className="receipt-btn receipt-btn-primary">
            <Printer className="h-4 w-4" /> Print Bill
          </button>
          <button type="button" onClick={onClose} className="receipt-btn">
            <X className="h-4 w-4" /> Close
          </button>
        </div>

        <article className="receipt">
          <header className="receipt-header">
            <p className="receipt-brand">GOUDCONNECT</p>
            <p className="receipt-badge">✅ BOOKING CONFIRMED</p>
          </header>

          <div className="receipt-title">
            <h2>TODDY BOOKING RECEIPT</h2>
            <p className="receipt-telugu-big">ధన్యవాదాలు!</p>
            <p className="receipt-muted">Thank You for Your Booking</p>
          </div>

          <section>
            <h3>Booking Information</h3>
            <Table head={['Details', 'Information']} rows={bookingRows} />
          </section>

          <section>
            <h3>Order Details</h3>
            <Table head={['Item', 'Details']} rows={orderRows} />
          </section>

          <section className="receipt-total">
            <p>Total Bill Amount</p>
            <p className="receipt-total-amount">{inr(total)}</p>
          </section>

          <section className="receipt-thanks">
            <p className="receipt-thanks-title">🙏 Thank You!</p>
            <p>Thank you for choosing GoudConnect. We appreciate your trust and support. We hope to serve you again!</p>
            <p className="receipt-telugu">గౌడ్ కనెక్ట్‌ను ఎంచుకున్నందుకు ధన్యవాదాలు. మీ ఆదరణకు మా కృతజ్ఞతలు!</p>
          </section>

          <footer className="receipt-footer">
            <p>This is a computer-generated booking receipt.</p>
            <p className="receipt-powered">Powered by GoudConnect ❤️</p>
          </footer>
        </article>
      </div>
    </div>,
    document.body
  );
}
