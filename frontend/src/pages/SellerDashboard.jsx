import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Pencil, MapPin, Phone, Star, CalendarDays, LogOut, Droplets, Sun, Moon,
  ClipboardList, IndianRupee, CircleCheck, X, LogIn, UserPlus, House, Lock, ShieldCheck, Printer,
} from 'lucide-react';
import { useSeller, setSeller, clearSeller, initials, apiError } from '../lib/auth';
import BookingReceipt, { formatBookingId } from '../components/BookingReceipt';

const PRICE_PER_LITER = 100;

const isToday = (value) => {
  if (!value) return false;
  const d = new Date(value);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

const formatDate = (value, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  value ? new Date(value).toLocaleDateString('en-IN', opts) : '—';

/* ---------- Logged-out view ---------- */
function LoggedOutView({ justLoggedOut }) {
  return (
    <div className="max-w-lg mx-auto mt-6 sm:mt-12">
      {justLoggedOut && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-800">
          <CircleCheck className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">You've been logged out safely. See you soon!</p>
        </div>
      )}
      <div className="bg-white rounded-2xl shadow-md p-8 text-center">
        <div className="mx-auto mb-5 h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center">
          <Lock className="h-8 w-8 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Seller Dashboard</h2>
        <p className="mt-2 text-gray-500">
          {justLoggedOut
            ? 'Your session has ended. Log in again to manage your stock, availability and bookings.'
            : 'You are not logged in. Please log in to see your stock, availability and bookings.'}
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link to="/login" className="flex items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary-dark text-white font-semibold py-3 transition">
            <LogIn className="h-4 w-4" /> Log in
          </Link>
          <Link to="/login" state={{ register: true }} className="flex items-center justify-center gap-2 rounded-lg border border-primary text-primary-dark hover:bg-green-50 font-semibold py-3 transition">
            <UserPlus className="h-4 w-4" /> Register as seller
          </Link>
        </div>
        <Link to="/" className="mt-5 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
          <House className="h-4 w-4" /> Back to home
        </Link>
      </div>
    </div>
  );
}

/* ---------- Small pieces ---------- */
function StatCard({ icon: Icon, label, value, sub, tone }) {
  const tones = {
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    blue: 'bg-sky-50 text-sky-700 ring-sky-100',
    violet: 'bg-violet-50 text-violet-700 ring-violet-100',
  };
  return (
    <div className="bg-white rounded-xl shadow-sm ring-1 ring-gray-100 p-4 flex items-start gap-3">
      <div className={`h-10 w-10 shrink-0 rounded-lg ring-1 flex items-center justify-center ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function SlotToggle({ icon: Icon, title, time, on, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition text-left ${
        on ? 'border-primary bg-emerald-50' : 'border-gray-200 bg-gray-50 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`h-6 w-6 ${on ? 'text-primary-dark' : 'text-gray-400'}`} />
        <div>
          <span className="font-semibold text-gray-800">{title}</span>
          <p className="text-xs text-gray-500">{time}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs font-bold uppercase ${on ? 'text-primary-dark' : 'text-gray-400'}`}>{on ? 'Open' : 'Closed'}</span>
        <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${on ? 'bg-primary' : 'bg-gray-300'}`}>
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${on ? 'translate-x-6' : 'translate-x-1'}`} />
        </span>
      </div>
    </button>
  );
}

/* ---------- Profile edit form ---------- */
function ProfileEditor({ seller, onCancel, onSaved }) {
  const [form, setForm] = useState({
    name: seller.name || '',
    village: seller.village || '',
    phone: seller.phone || '',
    newPassword: '',
    currentPassword: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await axios.put(`/api/seller/profile/${seller.id}`, form);
      onSaved(res.data);
    } catch (err) {
      setError(apiError(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const input = 'w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:outline-none';

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl shadow-md p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-gray-800">Edit your details</h3>
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600" aria-label="Cancel editing">
          <X className="h-5 w-5" />
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
          <input name="name" required value={form.name} onChange={change} className={input} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Village</label>
          <input name="village" required value={form.village} onChange={change} className={input} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone number</label>
          <input name="phone" type="tel" required value={form.phone} onChange={change} className={input} />
          <p className="text-xs text-gray-500 mt-1">You'll use this to log in.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">New password <span className="text-gray-400 font-normal">(optional)</span></label>
          <input name="newPassword" type="password" value={form.newPassword} onChange={change} className={input} placeholder="Leave blank to keep current" autoComplete="new-password" />
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-amber-50 border border-amber-100 p-4">
        <label className="flex items-center gap-2 text-sm font-medium text-amber-900 mb-2">
          <ShieldCheck className="h-4 w-4" /> Confirm with your current password
        </label>
        <input name="currentPassword" type="password" required value={form.currentPassword} onChange={change} className={`${input} bg-white`} autoComplete="current-password" />
      </div>

      <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white font-semibold disabled:opacity-60">
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

/* ---------- Main dashboard ---------- */
export default function SellerDashboard() {
  const seller = useSeller();
  const location = useLocation();
  const navigate = useNavigate();
  const justLoggedOut = Boolean(location.state?.loggedOut);

  const [profile, setProfile] = useState(seller);
  const [availability, setAvailability] = useState({ morningAvailable: false, eveningAvailable: false, stockCount: 0 });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [editing, setEditing] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [filter, setFilter] = useState('all');
  const [receiptBooking, setReceiptBooking] = useState(null);

  const sellerId = seller?.id;

  useEffect(() => {
    if (!sellerId) return;
    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const [profileRes, availRes, bookingsRes] = await Promise.allSettled([
          axios.get(`/api/seller/profile/${sellerId}`),
          axios.get(`/api/availability/today/${sellerId}`),
          axios.get(`/api/bookings/seller/${sellerId}`),
        ]);
        if (cancelled) return;
        if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data);
        if (availRes.status === 'fulfilled' && availRes.value.data) {
          const a = availRes.value.data;
          setAvailability({
            morningAvailable: !!a.morningAvailable,
            eveningAvailable: !!a.eveningAvailable,
            stockCount: a.stockCount ?? 0,
          });
        }
        if (bookingsRes.status === 'fulfilled') setBookings(Array.isArray(bookingsRes.value.data) ? bookingsRes.value.data : []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [sellerId]);

  const stats = useMemo(() => {
    const today = bookings.filter((b) => isToday(b.createdAt));
    const todayLiters = today.reduce((s, b) => s + (Number(b.quantity) || 0), 0);
    const totalLiters = bookings.reduce((s, b) => s + (Number(b.quantity) || 0), 0);
    return { today, todayLiters, totalLiters };
  }, [bookings]);

  if (!seller) return <LoggedOutView justLoggedOut={justLoggedOut} />;

  const p = profile || seller;

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await axios.post('/api/availability/update', { sellerId: seller.id, ...availability });
      setMessage({ ok: true, text: 'Availability updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ ok: false, text: apiError(err, 'Failed to update availability.') });
    } finally {
      setSaving(false);
    }
  };

  const handleProfileSaved = (updated) => {
    setProfile(updated);
    setSeller(updated);
    setEditing(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleLogout = () => {
    clearSeller();
    navigate('/dashboard', { replace: true, state: { loggedOut: true } });
  };

  const slotsOpen = (availability.morningAvailable ? 1 : 0) + (availability.eveningAvailable ? 1 : 0);
  const shown = filter === 'today' ? stats.today : bookings;
  const todayLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Profile hero */}
      {editing ? (
        <ProfileEditor seller={p} onCancel={() => setEditing(false)} onSaved={handleProfileSaved} />
      ) : (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-500 text-white shadow-md">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute right-20 -bottom-12 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6">
            <div className="h-20 w-20 shrink-0 rounded-2xl bg-white text-emerald-600 text-3xl font-extrabold flex items-center justify-center shadow">
              {initials(p.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-emerald-100 text-sm">{todayLabel}</p>
              <h2 className="text-3xl font-extrabold truncate">Welcome, {p.name}</h2>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1"><MapPin className="h-4 w-4" /> {p.village}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1"><Phone className="h-4 w-4" /> {p.phone}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  {p.ratingCount ? `${Number(p.rating).toFixed(1)} (${p.ratingCount})` : 'No ratings yet'}
                </span>
                {p.createdAt && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1"><CalendarDays className="h-4 w-4" /> Since {formatDate(p.createdAt, { month: 'short', year: 'numeric' })}</span>
                )}
              </div>
            </div>
            <div className="flex gap-2 md:flex-col">
              <button onClick={() => setEditing(true)} className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-white text-emerald-700 font-semibold px-4 py-2 hover:bg-emerald-50 transition">
                <Pencil className="h-4 w-4" /> Edit details
              </button>
              <button onClick={handleLogout} className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-white/50 font-semibold px-4 py-2 hover:bg-white/15 transition">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>
        </section>
      )}

      {profileSaved && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-800 text-sm font-medium">
          <CircleCheck className="h-5 w-5" /> Your details were updated.
        </div>
      )}

      {/* Highlights */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Droplets} tone="green" label="Today's stock" value={`${availability.stockCount} L`} sub={availability.stockCount > 0 ? 'Available to sell' : 'Add stock below'} />
        <StatCard icon={Sun} tone="amber" label="Slots open" value={`${slotsOpen} / 2`} sub={slotsOpen === 0 ? 'Customers can’t book' : [availability.morningAvailable && 'Morning', availability.eveningAvailable && 'Evening'].filter(Boolean).join(' & ')} />
        <StatCard icon={ClipboardList} tone="blue" label="Bookings today" value={stats.today.length} sub={`${stats.todayLiters} L requested`} />
        <StatCard icon={IndianRupee} tone="violet" label="Total earnings (est.)" value={`₹${(stats.totalLiters * PRICE_PER_LITER).toLocaleString('en-IN')}`} sub={`${bookings.length} bookings · ${stats.totalLiters} L`} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Availability */}
        <section className="lg:col-span-2 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 p-6 h-fit">
          <h3 className="text-lg font-bold text-gray-800">Today's stock & availability</h3>
          <p className="text-sm text-gray-500 mb-5">Customers see this on the home page.</p>

          {message && (
            <div className={`p-3 rounded-lg mb-4 text-sm ${message.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{message.text}</div>
          )}

          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-16 rounded-xl bg-gray-100" /><div className="h-16 rounded-xl bg-gray-100" /><div className="h-20 rounded-xl bg-gray-100" />
            </div>
          ) : (
            <div className="space-y-3">
              <SlotToggle icon={Sun} title="Morning slot" time="6:00 AM – 10:00 AM" on={availability.morningAvailable}
                onClick={() => setAvailability({ ...availability, morningAvailable: !availability.morningAvailable })} />
              <SlotToggle icon={Moon} title="Evening slot" time="4:00 PM – 8:00 PM" on={availability.eveningAvailable}
                onClick={() => setAvailability({ ...availability, eveningAvailable: !availability.eveningAvailable })} />

              <div className="p-4 rounded-xl bg-gray-50 border-2 border-gray-200">
                <label className="block font-semibold text-gray-800 mb-2">Estimated stock (liters)</label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setAvailability({ ...availability, stockCount: Math.max(0, availability.stockCount - 1) })}
                    className="h-10 w-10 rounded-lg border border-gray-300 bg-white text-xl font-bold text-gray-600 hover:bg-gray-100">−</button>
                  <input type="number" min="0" value={availability.stockCount}
                    onChange={(e) => setAvailability({ ...availability, stockCount: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="flex-1 text-center text-lg font-bold border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" />
                  <button type="button" onClick={() => setAvailability({ ...availability, stockCount: availability.stockCount + 1 })}
                    className="h-10 w-10 rounded-lg border border-gray-300 bg-white text-xl font-bold text-gray-600 hover:bg-gray-100">+</button>
                </div>
              </div>

              <button onClick={handleSave} disabled={saving}
                className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-60">
                {saving ? 'Saving...' : 'Save updates'}
              </button>
            </div>
          )}
        </section>

        {/* Bookings */}
        <section className="lg:col-span-3 bg-white rounded-2xl shadow-sm ring-1 ring-gray-100 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Bookings</h3>
              <p className="text-sm text-gray-500">Newest first</p>
            </div>
            <div className="inline-flex rounded-lg bg-gray-100 p-1 text-sm">
              {[['all', `All (${bookings.length})`], ['today', `Today (${stats.today.length})`]].map(([key, label]) => (
                <button key={key} onClick={() => setFilter(key)}
                  className={`px-3 py-1.5 rounded-md font-medium transition ${filter === key ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-xl bg-gray-100" />)}
            </div>
          ) : shown.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-3 font-medium text-gray-600">{filter === 'today' ? 'No bookings today yet' : 'No bookings yet'}</p>
              <p className="text-sm text-gray-400">Keep your slots open and stock updated so customers can book.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {shown.map((b) => {
                const fresh = isToday(b.createdAt);
                return (
                  <li key={b.id} className={`rounded-xl border p-4 flex items-center gap-4 ${fresh ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-100 bg-gray-50'}`}>
                    <div className="h-11 w-11 shrink-0 rounded-full bg-white ring-1 ring-gray-200 flex items-center justify-center font-bold text-gray-600">
                      {initials(b.customerName)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-gray-800 truncate">{b.customerName}</h4>
                        {fresh && <span className="text-[10px] uppercase font-bold tracking-wide bg-primary text-white px-1.5 py-0.5 rounded">New</span>}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500 mt-0.5">
                        <a href={`tel:${b.customerPhone}`} className="inline-flex items-center gap-1 hover:text-primary-dark"><Phone className="h-3.5 w-3.5" /> {b.customerPhone}</a>
                        <span className="inline-flex items-center gap-1">
                          {String(b.pickupTime).toLowerCase().includes('even') ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />} {b.pickupTime}
                        </span>
                        {b.createdAt && <span>{formatDate(b.createdAt, { day: 'numeric', month: 'short' })}</span>}
                        <span className="text-xs text-gray-400">{formatBookingId(b)}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-gray-900">{b.quantity} L</p>
                      <p className="text-sm font-semibold text-emerald-700">₹{(b.quantity * PRICE_PER_LITER).toLocaleString('en-IN')}</p>
                      <button
                        type="button"
                        onClick={() => setReceiptBooking(b)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-gray-600 hover:border-primary hover:text-primary-dark transition"
                        title="Print bill"
                      >
                        <Printer className="h-3.5 w-3.5" /> Bill
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {receiptBooking && (
        <BookingReceipt booking={receiptBooking} seller={p} onClose={() => setReceiptBooking(null)} />
      )}
    </div>
  );
}
