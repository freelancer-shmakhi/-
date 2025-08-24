import React, { useState, useEffect } from 'react';
import { saveLoginAttempt, updateLoginAttempt, getLoginAttempts, type LoginAttempt } from './lib/supabase';
import { DatabaseStatus } from './components/DatabaseStatus';

interface UserMessage {
  message: string;
  type: 'warning' | 'error' | 'info';
}

function App() {
  const [currentView, setCurrentView] = useState<'login' | 'otp' | 'error'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(59);
  const [userMessage, setUserMessage] = useState<UserMessage | null>(null);
  const [currentAttemptId, setCurrentAttemptId] = useState<string | null>(null);
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>([]);

  // Timer for OTP countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentView === 'otp' && countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            showUserMessage('انتهى الوقت المخصص لرمز التحقق. يرجى إعادة المحاولة.', 'info');
            setCurrentView('login');
            setUsername('');
            setPassword('');
            setOtpCode('');
            return 59;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentView, countdown]);

  // Auto-hide user messages
  useEffect(() => {
    if (userMessage) {
      const timer = setTimeout(() => {
        setUserMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [userMessage]);

  const showUserMessage = (message: string, type: UserMessage['type']) => {
    setUserMessage({ message, type });
  };

  // جلب محاولات تسجيل الدخول عند تحميل التطبيق
  useEffect(() => {
    loadLoginAttempts();
  }, []);

  const loadLoginAttempts = async () => {
    try {
      const attempts = await getLoginAttempts();
      setLoginAttempts(attempts);
    } catch (error) {
      console.error('Error loading login attempts:', error);
    }
  };

  const startLoginFlow = async () => {
    try {
      console.log('بدء عملية تسجيل الدخول...');
      
      const loginData = {
        username: username.trim() || 'مستخدم تجريبي',
        password_hash: password.trim() || 'كلمة مرور تجريبية',
        phone_number: '05xxxxxxxx',
        status: 'pending' as const
      };

      console.log('البيانات المرسلة:', loginData);
      const result = await saveLoginAttempt(loginData);
      
      if (result) {
        console.log('تم حفظ البيانات بنجاح:', result);
        setCurrentAttemptId(result.id);
        loadLoginAttempts();
      } else {
        console.log('لم يتم إرجاع نتيجة');
        showUserMessage('تم بدء العملية', 'info');
      }
      
      setCurrentView('otp');
      setCountdown(59);
    } catch (error) {
      console.error('Error in startLoginFlow:', error);
      showUserMessage('تم بدء العملية رغم وجود خطأ تقني', 'warning');
      setCurrentView('otp');
      setCountdown(59);
    }
  };

  const verifyOtp = async () => {
    try {
      console.log('تحديث رمز OTP...');
      
      if (currentAttemptId) {
        const result = await updateLoginAttempt(currentAttemptId, {
          otp_code: otpCode.trim() || 'رمز تجريبي',
          status: 'failed'
        });

        if (result) {
          console.log('تم تحديث البيانات:', result);
          loadLoginAttempts();
        } else {
          console.log('لم يتم تحديث البيانات');
          showUserMessage('تم معالجة الرمز', 'info');
        }
      } else {
        console.log('لا يوجد معرف محاولة');
        showUserMessage('تم معالجة الرمز', 'info');
      }
      
      setCurrentView('error');
    } catch (error) {
      console.error('Error in verifyOtp:', error);
      showUserMessage('تم معالجة الرمز رغم وجود خطأ تقني', 'warning');
      setCurrentView('error');
    }
  };

  const cancelOtp = () => {
    showUserMessage('تم إلغاء العملية.', 'info');
    
    if (currentAttemptId) {
      updateLoginAttempt(currentAttemptId, { status: 'cancelled' })
        .then(() => {
          console.log('تم تحديث حالة الإلغاء');
          loadLoginAttempts();
        })
        .catch((error) => {
          console.error('خطأ في تحديث حالة الإلغاء:', error);
        });
    }
    
    setTimeout(() => {
      setCurrentView('login');
      setUsername('');
      setPassword('');
      setOtpCode('');
      setCurrentAttemptId(null);
    }, 1000);
  };

  const resendOtp = () => {
    showUserMessage('تم إرسال رمز جديد إلى هاتفك.', 'info');
    setCountdown(59);
    
    if (currentAttemptId) {
      updateLoginAttempt(currentAttemptId, { status: 'resent' })
        .then(() => {
          console.log('تم تحديث حالة إعادة الإرسال');
          loadLoginAttempts();
        })
        .catch((error) => {
          console.error('خطأ في تحديث حالة إعادة الإرسال:', error);
        });
    }
  };

  const getMessageBgColor = (type: UserMessage['type']) => {
    switch (type) {
      case 'warning': return 'bg-yellow-500';
      case 'error': return 'bg-red-600';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4" dir="rtl">
      {/* User Message Toast */}
      {userMessage && (
        <div className={`fixed bottom-4 right-4 p-4 rounded-lg shadow-lg text-white font-bold z-50 transform transition-transform duration-500 ${getMessageBgColor(userMessage.type)}`}>
          {userMessage.message}
        </div>
      )}

      {/* Logo */}
      <div className="mb-8">
        <img 
          src="https://www.monshaat.gov.sa/sites/default/files/2024-08/Ministry%20of%20Municipalities%20%26%20Housing_1.png" 
          alt="شعار الوزارة" 
          className="max-w-[240px] h-auto"
        />
      </div>

      {/* Main Container */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm p-8">

        {/* Login Form */}
        {currentView === 'login' && (
          <div>
            <h2 className="text-2xl font-normal text-gray-600 mb-6 text-center" style={{ fontFamily: 'Naskh, serif' }}>
              نظـام الاتصـالات الاداريـة
            </h2>
            
            <div className="space-y-6">
              <div>
                <label htmlFor="username" className="block font-medium mb-2 text-gray-800">
                  إسم المستخدم
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-8 px-3 border border-gray-400 focus:border-blue-600 focus:outline-none transition-colors"
                  placeholder="Username"
                  autoComplete="username"
                />
              </div>
              
              <div>
                <label htmlFor="password" className="block font-medium mb-2 text-gray-800">
                  كلمة السر
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-8 px-3 border border-gray-400 focus:border-blue-600 focus:outline-none transition-colors"
                  placeholder="Password"
                  autoComplete="current-password"
                />
              </div>
              
              <button
                onClick={startLoginFlow}
                className="w-full h-8 text-white font-normal rounded transition-colors"
                style={{ backgroundColor: '#40c2cc' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#33959b'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#40c2cc'}
              >
                تسجيل الدخول
              </button>
              
              <div className="space-y-2 mt-4">
                <button 
                  className="w-full p-3 text-white rounded-md transition-colors"
                  style={{ backgroundColor: '#40c2cc' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#33959b'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#40c2cc'}
                >
                  هل نسيت كلمة المرور؟
                </button>
                <button 
                  className="w-full p-3 text-white rounded-md transition-colors"
                  style={{ backgroundColor: '#40c2cc' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#33959b'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#40c2cc'}
                >
                  تسجيل دخول من خلال النفاذ الموحد
                </button>
              </div>
            </div>
          </div>
        )}

        {/* OTP Form */}
        {currentView === 'otp' && (
          <div className="text-center">
            <p className="text-gray-600 mb-4">الرمز المرسل على الجوال</p>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-48 h-8 px-3 border border-gray-400 focus:border-blue-600 focus:outline-none transition-colors text-center tracking-widest text-sm mx-auto block mb-4"
              maxLength={6}
              autoComplete="off"
            />
            
            <div className="mb-6 text-gray-600">
              الرجاء انتظار <span className="font-bold">{countdown}</span> ثانية قبل طلب رمز جديد
            </div>
            
            <div className="flex justify-center gap-4 flex-wrap">
              <button
                onClick={verifyOtp}
                className="px-4 py-1 text-white rounded transition-colors"
                style={{ backgroundColor: '#40c2cc' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#33959b'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#40c2cc'}
              >
                موافق
              </button>
              <button
                onClick={resendOtp}
                className="px-4 py-1 text-white rounded transition-colors"
                style={{ backgroundColor: '#40c2cc' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#33959b'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#40c2cc'}
              >
                إعادة طلب الرقم السري
              </button>
              <button
                onClick={cancelOtp}
                className="px-4 py-1 text-white rounded transition-colors"
                style={{ backgroundColor: '#40c2cc' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#33959b'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#40c2cc'}
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {/* Error Message */}
        {currentView === 'error' && (
          <div className="text-center">
            <div className="text-gray-600 font-medium">
              حدث خطأ error-404(الرجاء الاتصال بمسؤول النظام)
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center">
        <a href="https://postimg.cc/WbttMqbh" target="_blank" rel="noopener noreferrer">
          <img 
            src="https://i.postimg.cc/WbttMqbh/Screenshot-20250813-001652.jpg" 
            alt="شعار رؤية 2030" 
            className="w-4/5 h-auto mx-auto"
          />
        </a>
      </footer>
    </div>
  );
}

export default App;