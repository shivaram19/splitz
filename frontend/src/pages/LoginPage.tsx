import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, User, ArrowRight, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/hooks/useAuth';
import { cn } from '@/utils';
import toast from 'react-hot-toast';

type Step = 'phone' | 'register';

export default function LoginPage() {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, register } = useAuthStore();
  const navigate = useNavigate();

  const handlePhoneSubmit = async () => {
    if (phone.length < 10) {
      toast.error('Enter a valid phone number');
      return;
    }

    setIsLoading(true);
    try {
      await login(`+91${phone}`);
      toast.success('Welcome back! 🎉');
      navigate('/');
    } catch (error: any) {
      if (error.message?.includes('not found')) {
        setStep('register');
      } else {
        toast.error('Something went wrong');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !displayName) {
      toast.error('Fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        phone: `+91${phone}`,
        username: username.toLowerCase().replace(/\s/g, '_'),
        displayName,
      });
      toast.success('Account created! 🚀');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-primary relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-20 -right-20 w-80 h-80 rounded-full bg-accent-purple/30 blur-[100px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          className="absolute bottom-40 -left-20 w-72 h-72 rounded-full bg-accent-pink/30 blur-[100px]"
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen px-6 py-12">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="inline-block mb-4"
          >
            <Sparkles className="w-12 h-12 text-accent-purple" />
          </motion.div>
          <h1 className="font-display text-5xl font-extrabold gradient-text mb-3">
            splitz
          </h1>
          <p className="text-gray-500 text-lg">split it ur way ✨</p>
        </motion.div>

        {/* Form */}
        <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full">
          <AnimatePresence mode="wait">
            {step === 'phone' ? (
              <PhoneStep
                key="phone"
                phone={phone}
                setPhone={setPhone}
                onSubmit={handlePhoneSubmit}
                isLoading={isLoading}
              />
            ) : (
              <RegisterStep
                key="register"
                username={username}
                setUsername={setUsername}
                displayName={displayName}
                setDisplayName={setDisplayName}
                onSubmit={handleRegister}
                onBack={() => setStep('phone')}
                isLoading={isLoading}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-gray-600 text-sm"
        >
          By continuing, you agree to our Terms & Privacy Policy
        </motion.p>
      </div>
    </div>
  );
}

function PhoneStep({
  phone,
  setPhone,
  onSubmit,
  isLoading,
}: {
  phone: string;
  setPhone: (v: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="font-display text-2xl font-bold text-white mb-2">
          What's your number?
        </h2>
        <p className="text-gray-500">We'll send you a magic link 🪄</p>
      </div>

      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-gray-400">
          <Phone className="w-5 h-5" />
          <span className="text-white font-medium">+91</span>
        </div>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          placeholder="9876543210"
          className="w-full pl-24 pr-4 py-4 bg-background-card rounded-2xl border border-glass-border
                     text-white text-lg font-medium placeholder:text-gray-600
                     focus:border-accent-purple transition-colors"
          autoFocus
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onSubmit}
        disabled={isLoading || phone.length < 10}
        className={cn(
          'w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2',
          'btn-gradient disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        {isLoading ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
          />
        ) : (
          <>
            Continue <ArrowRight className="w-5 h-5" />
          </>
        )}
      </motion.button>
    </motion.div>
  );
}

function RegisterStep({
  username,
  setUsername,
  displayName,
  setDisplayName,
  onSubmit,
  onBack,
  isLoading,
}: {
  username: string;
  setUsername: (v: string) => void;
  displayName: string;
  setDisplayName: (v: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  isLoading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="font-display text-2xl font-bold text-white mb-2">
          Almost there! 🎊
        </h2>
        <p className="text-gray-500">Tell us a bit about yourself</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="w-full pl-12 pr-4 py-4 bg-background-card rounded-2xl border border-glass-border
                       text-white placeholder:text-gray-600 focus:border-accent-purple transition-colors"
            autoFocus
          />
        </div>

        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">@</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            placeholder="username"
            className="w-full pl-12 pr-4 py-4 bg-background-card rounded-2xl border border-glass-border
                       text-white placeholder:text-gray-600 focus:border-accent-purple transition-colors"
          />
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onSubmit}
        disabled={isLoading || !username || !displayName}
        className={cn(
          'w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2',
          'btn-gradient disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        {isLoading ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
          />
        ) : (
          <>
            Let's go! <Sparkles className="w-5 h-5" />
          </>
        )}
      </motion.button>

      <button
        onClick={onBack}
        className="w-full py-3 text-gray-500 text-sm hover:text-white transition-colors"
      >
        ← Use different number
      </button>
    </motion.div>
  );
}
