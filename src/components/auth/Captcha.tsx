import React, { useState, useEffect } from 'react';
import { RefreshCcw, CheckCircle2 } from 'lucide-react';

interface CaptchaProps {
  onVerify: (isValid: boolean) => void;
}

const Captcha: React.FC<CaptchaProps> = ({ onVerify }) => {
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState(false);

  const generateProblem = () => {
    setNum1(Math.floor(Math.random() * 10) + 1);
    setNum2(Math.floor(Math.random() * 10) + 1);
    setAnswer('');
    setError(false);
    setIsVerified(false);
    onVerify(false);
  };

  useEffect(() => {
    generateProblem();
  }, []);

  const handleVerify = () => {
    if (parseInt(answer) === num1 + num2) {
      setIsVerified(true);
      setError(false);
      onVerify(true);
    } else {
      setError(true);
      onVerify(false);
    }
  };

  return (
    <div className="flex flex-col space-y-3 p-4 border rounded-xl bg-white/50 backdrop-blur-sm relative overflow-hidden">
      {/* Visual background element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
      
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">Security Verification</label>
        <button 
          type="button" 
          onClick={generateProblem}
          disabled={isVerified}
          className="text-slate-400 hover:text-primary transition-colors disabled:opacity-50"
        >
          <RefreshCcw className="w-4 h-4" />
        </button>
      </div>
      
      {isVerified ? (
        <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg flex items-center justify-center space-x-2 border border-emerald-100">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold">Verified Successfully</span>
        </div>
      ) : (
        <div className="flex items-center space-x-3">
          <div className="bg-slate-100 px-4 py-2 rounded-lg font-mono text-lg font-semibold tracking-wider text-slate-800 shadow-inner flex-1 text-center select-none">
            {num1} + {num2} = ?
          </div>
          <input
            type="number"
            value={answer}
            onChange={(e) => { setAnswer(e.target.value); setError(false); }}
            placeholder="Sum"
            className={`w-20 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all text-center ${
              error ? 'border-red-300 focus:ring-red-200 bg-red-50 text-red-900' : 'border-slate-200 focus:ring-primary/20'
            }`}
          />
          <button
            type="button"
            onClick={handleVerify}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
          >
            Check
          </button>
        </div>
      )}
      
      {error && !isVerified && (
        <span className="text-xs text-red-500 font-medium">Incorrect answer, please try again.</span>
      )}
    </div>
  );
};

export default Captcha;
