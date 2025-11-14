
import React, { useState } from 'react';
import { loginLocal, registerLocal } from '../services/localAuth';
import { motion } from 'framer-motion';

interface AuthProps {
  onLoginSuccess: () => void;
}

const logoDataUri = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMTAgOTAgSDkwIFY1MCBMNTAgMjAgTDEwIDUwIFoiIGZpbGw9IiNGRkY3RUQiIHN0cm9rZT0iI0ExNjIwNyIgc3Ryb2tlLXdpZHRoPSI0Ii8+PHJlY3QgeD0iNDAiIHk9IjYwIiB3aWR0aD0iMjAiIGhlaWdodD0iMzAiIGZpbGw9IiNBMTYyMDciLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1MCwgNTUpIHNjYWxlKDAuMikiPjxjaXJjbGUgY3g9IjAiIGN5PSIwIiByPSIyNSIgZmlsbD0iI0Y5NzMxNiIvPjxjaXJjbGUgY3g9Ii0xMCIgY3k9Ii0yMCIgcj0iMTUiIGZpbGw9IiNGOTczMTYiLz48cG9seWdvbiBwb2ludHM9IjE1LC0xOCAyNSwtMTUgMTUsLTEyIiBmaWxsPSIjNDIyMDA2Ii8+PGNpcmNsZSBjeD0iLTE1IiBjeT0iLTIyIiByPSIzIiBmaWxsPSIjNDIyMDA2Ii8+PC9nPjwvc3ZnPg==";

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [name, setName] = useState(''); // For registration
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{4}$/.test(pin)) {
        setError('PIN must be exactly 4 digits.');
        return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        await loginLocal({ phone, pin });
      } else {
        await registerLocal({ phone, pin, name });
      }
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const inputClasses = "w-full p-4 bg-brand-surface rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner text-center";

  return (
    <div className="h-screen w-full max-w-lg mx-auto flex flex-col font-sans overflow-hidden bg-brand-bg">
        <div className="flex-grow flex flex-col items-center justify-center p-6 space-y-4">
            <motion.div 
                initial={{ y: -20, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                transition={{ delay: 0.2 }}>
                <img src={logoDataUri} alt="My Poultry Pro Logo" className="w-48 h-auto mb-2" />
            </motion.div>

            <motion.h1 
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-extrabold text-brand-text-strong"
            >
                My Poultry Pro
            </motion.h1>

            <motion.p 
              initial={{ y: -10, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              transition={{ delay: 0.4 }}
              className="text-lg font-semibold text-brand-text-soft"
            >
                Welcome back, Farmer!
            </motion.p>
            
            <motion.div 
                initial={{ y: 20, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                transition={{ delay: 0.5 }}
                className="w-full max-w-sm bg-brand-surface/50 p-6 rounded-3xl shadow-farm"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Your Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required={!isLogin}
                            className={inputClasses}
                        />
                    )}
                    <input
                        type="tel"
                        placeholder="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className={inputClasses}
                    />
                    <input
                        type="password"
                        placeholder="4-Digit PIN"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        required
                        maxLength={4}
                        inputMode="numeric"
                        className={inputClasses}
                    />

                    {error && <p className="text-danger text-sm text-center">{error}</p>}

                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-brand-accent text-white py-4 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30 disabled:bg-gray-400 disabled:shadow-none"
                    >
                        {isLoading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
                    </motion.button>
                </form>

                 <p className="text-center text-sm text-brand-text-soft mt-6">
                    {isLogin ? "Don't have an account?" : 'Already have an account?'}
                    <button
                        onClick={() => { setIsLogin(!isLogin); setError(''); }}
                        className="font-bold text-brand-accent ml-2 hover:underline focus:outline-none"
                    >
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </p>
            </motion.div>
        </div>
    </div>
  );
};

export default Auth;
