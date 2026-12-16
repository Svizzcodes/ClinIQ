import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle2, Shield, RefreshCw } from 'lucide-react';

interface RealCaptchaProps {
  onVerify: (isValid: boolean) => void;
}

export const RealCaptcha: React.FC<RealCaptchaProps> = ({ onVerify }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [captchaText, setCaptchaText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState(false);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let text = '';
    for (let i = 0; i < 6; i++) {
        text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(text);
    setUserInput('');
    setError(false);
    onVerify(false);
    drawCaptcha(text);
  };

  const drawCaptcha = (text: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background noise
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.2)`;
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distorted Text
    ctx.font = 'bold 28px monospace';
    ctx.textBaseline = 'middle';
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const x = 20 + i * 25;
      const y = canvas.height / 2 + (Math.random() * 10 - 5);
      const angle = (Math.random() - 0.5) * 0.4;
      
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = `rgb(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100})`;
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    // Interference lines
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleVerify = () => {
    if (userInput === captchaText) {
      setIsVerified(true);
      setError(false);
      onVerify(true);
    } else {
      setError(true);
      setIsVerified(false);
      onVerify(false);
      generateCaptcha();
    }
  };

  if (isVerified) {
    return (
      <div className="flex items-center justify-center p-4 rounded-xl bg-cliniq-success/15 border border-cliniq-success/30 text-foreground">
        <CheckCircle2 className="w-5 h-5 text-cliniq-success mr-2" />
        <span className="font-semibold text-sm">Verification Complete</span>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-muted/40 border border-border shadow-sm">
       <div className="flex items-center justify-between mb-3 text-foreground">
        <div className="flex items-center gap-2">
           <Shield className="w-5 h-5 text-primary" />
           <p className="text-sm font-semibold">Security Verification</p>
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-3 mb-2">
        <div className="relative overflow-hidden rounded-lg border border-border w-full flex justify-center bg-white/95 p-2">
          <canvas ref={canvasRef} width={200} height={60} className="rounded" />
        </div>
        <div className="flex gap-2 w-full">
           <Input 
             placeholder="Type the text you see..." 
             value={userInput} 
             onChange={(e) => { setUserInput(e.target.value); setError(false); }}
             className={`flex-1 bg-background/80 ${error ? 'border-destructive bg-destructive/10' : ''}`}
             onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleVerify(); } }}
           />
           <Button variant="outline" type="button" onClick={generateCaptcha} className="px-3" title="Reload CAPTCHA">
             <RefreshCw className="w-4 h-4 text-foreground" />
           </Button>
        </div>
        {error && <p className="text-xs text-destructive font-medium self-start">Incorrect verification. Please try again.</p>}
      </div>
      
      <Button type="button" variant="secondary" onClick={handleVerify} className="w-full font-bold tracking-wide mt-2">
        VERIFY
      </Button>
    </div>
  );
};
