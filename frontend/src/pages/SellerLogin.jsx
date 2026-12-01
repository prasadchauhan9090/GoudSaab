import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { setSeller, getSeller, apiError } from '../lib/auth';
import ToddyTrees from '../components/ToddyTrees';
import toddyPalms from '../assets/toddy-palms.png';

export default function SellerLogin() {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(!location.state?.register);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    village: ''
  });
  const [pin, setPin] = useState('');
  const [pinVerified, setPinVerified] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post('/api/seller/verify-pin', { pin });
      setPinVerified(true);
    } catch (err) {
      setError(apiError(err, 'Invalid registration PIN'));
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setError('');
    setIsLogin(!isLogin);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const res = await axios.post('/api/seller/login', {
          phone: formData.phone,
          password: formData.password
        });
        setSeller(res.data);
        navigate('/dashboard');
      } else {
        const res = await axios.post('/api/seller/register', { ...formData, pin });
        setSeller(res.data);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(apiError(err, 'An error occurred'));
    } finally {
      setLoading(false);
    }
  };

  if (getSeller()) return <Navigate to="/dashboard" replace />;

  return (
    <>
    <ToddyTrees variant="login" />
    <div className="max-w-3xl mx-auto mt-6 sm:mt-10 grid md:grid-cols-2 bg-white/95 backdrop-blur rounded-2xl shadow-xl overflow-hidden">
      <div className="relative hidden md:block">
        <img src={toddyPalms} alt="Toddy palms with a tapper at work" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-900/30 to-transparent" />
        <div className="absolute bottom-0 p-6 text-white">
          <p className="text-xl font-bold">Sell your fresh toddy</p>
          <p className="text-sm text-emerald-50/90 mt-1">Reach customers in nearby villages and manage bookings in one place.</p>
        </div>
      </div>
    <div className="p-6 sm:p-8">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        {isLogin ? 'Seller Login' : 'Register as Seller'}
      </h2>
      
      {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}

      {!isLogin && !pinVerified ? (
      <form onSubmit={handlePinSubmit} className="space-y-4">
        <p className="text-sm text-gray-600 text-center">Enter the registration PIN to continue.</p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Registration PIN</label>
          <input type="password" inputMode="numeric" autoComplete="off" name="pin" required value={pin} onChange={(e) => setPin(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 tracking-widest text-center focus:ring-2 focus:ring-primary focus:outline-none" />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition duration-200">
          {loading ? 'Checking...' : 'Verify PIN'}
        </button>
      </form>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" name="name" required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Village</label>
              <input type="text" name="village" required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" onChange={handleChange} />
            </div>
          </>
        )}
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input type="tel" name="phone" required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" onChange={handleChange} />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input type="password" name="password" required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary focus:outline-none" onChange={handleChange} />
        </div>

        <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition duration-200">
          {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
        </button>
      </form>
      )}

      <div className="mt-4 text-center">
        <button type="button" onClick={toggleMode} className="text-sm text-primary hover:underline">
          {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
        </button>
      </div>
    </div>
    </div>
    </>
  );
}
