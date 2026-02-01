import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { login as apiLogin } from '../lib/api';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { Lock } from 'lucide-react';

const Login = () => {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleNumberClick = (num) => {
    if (pin.length < 6) {
      setPin(pin + num);
    }
  };

  const handleClear = () => {
    setPin('');
  };

  const handleLogin = async () => {
    if (pin.length < 4) {
      toast.error('Εισάγετε τουλάχιστον 4 ψηφία');
      return;
    }

    setLoading(true);
    try {
      const response = await apiLogin(pin);
      login(response.data);
      toast.success(`Καλωσήρθατε, ${response.data.name}!`);
      navigate('/tables');
    } catch (error) {
      toast.error('Λάθος κωδικός PIN');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/20 mb-4">
              <Lock className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Petrino Order</h1>
            <p className="text-lg text-muted-foreground">Εισάγετε τον κωδικό σας</p>
          </div>

          {/* PIN Display */}
          <div className="bg-muted rounded-xl p-6 border-2 border-border">
            <div className="flex justify-center items-center h-16 space-x-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full transition-all ${
                    i < pin.length ? 'bg-primary scale-110' : 'bg-border'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Number Pad */}
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <Button
                key={num}
                onClick={() => handleNumberClick(num.toString())}
                className="h-16 text-2xl font-semibold bg-muted hover:bg-accent border-2 border-border"
                data-testid={`pin-btn-${num}`}
              >
                {num}
              </Button>
            ))}
            <Button
              onClick={handleClear}
              className="h-16 text-lg font-semibold bg-destructive/20 hover:bg-destructive/30 text-destructive border-2 border-destructive/30"
              data-testid="pin-btn-clear"
            >
              Καθαρισμός
            </Button>
            <Button
              onClick={() => handleNumberClick('0')}
              className="h-16 text-2xl font-semibold bg-muted hover:bg-accent border-2 border-border"
              data-testid="pin-btn-0"
            >
              0
            </Button>
            <Button
              onClick={handleLogin}
              disabled={loading || pin.length < 4}
              className="h-16 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="pin-btn-login"
            >
              {loading ? 'Σύνδεση...' : 'Είσοδος'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;