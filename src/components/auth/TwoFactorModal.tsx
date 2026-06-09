import React, { useState, useEffect } from 'react';
import { X, Shield, Mail, Smartphone } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardBody } from '../ui/Card';
import { OtpInput } from './OtpInput';

interface TwoFactorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (code: string) => void;
  email: string;
}

export const TwoFactorModal: React.FC<TwoFactorModalProps> = ({
  isOpen,
  onClose,
  onVerify,
  email
}) => {
  const [code, setCode] = useState('');
  const [method, setMethod] = useState<'email' | 'sms'>('email');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setResendTimer(30);
    setCanResend(false);

    const timer = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  const handleComplete = (otp: string) => {
    setCode(otp);
    if (otp.length === 6) {
      setTimeout(() => {
        onVerify(otp);
      }, 300);
    }
  };

  const handleResend = () => {
    setResendTimer(30);
    setCanResend(false);
    alert(`Code resent to your ${method}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md my-8">
          <div className="bg-white border-b px-6 py-4 flex justify-between items-center rounded-t-lg">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Shield size={24} className="text-primary-600" />
              Two-Factor Authentication
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <CardBody>
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {method === 'email' ? (
                    <Mail size={32} className="text-primary-600" />
                  ) : (
                    <Smartphone size={32} className="text-primary-600" />
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Verify Your Identity
                </h3>
                <p className="text-sm text-gray-600">
                  We've sent a 6-digit code to{' '}
                  <span className="font-medium text-gray-900">
                    {method === 'email' ? email : 'your phone'}
                  </span>
                </p>
              </div>

              {/* Method Selection */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('email')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    method === 'email'
                      ? 'bg-primary-50 text-primary-700 border-2 border-primary-500'
                      : 'bg-gray-50 text-gray-700 border-2 border-transparent'
                  }`}
                >
                  <Mail size={16} className="inline mr-1" />
                  Email
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('sms')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    method === 'sms'
                      ? 'bg-primary-50 text-primary-700 border-2 border-primary-500'
                      : 'bg-gray-50 text-gray-700 border-2 border-transparent'
                  }`}
                >
                  <Smartphone size={16} className="inline mr-1" />
                  SMS
                </button>
              </div>

              {/* OTP Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                  Enter Verification Code
                </label>
                <OtpInput length={6} onComplete={handleComplete} onChange={setCode} />
              </div>

              {/* Demo Helper */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-800 text-center">
                  <strong>Demo:</strong> Enter any 6 digits to verify
                </p>
              </div>

              {/* Resend */}
              <div className="text-center">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Resend Code
                  </button>
                ) : (
                  <p className="text-sm text-gray-500">
                    Resend code in {resendTimer}s
                  </p>
                )}
              </div>

              {/* Verify Button */}
              <Button
                type="button"
                onClick={() => onVerify(code)}
                disabled={code.length !== 6}
                fullWidth
              >
                Verify & Continue
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default TwoFactorModal;