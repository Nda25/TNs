import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, MapPin, ArrowLeft, Leaf } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');

  const handleNext = () => {
    if (step === 1 && name.trim()) {
      setStep(2);
    } else if (step === 2 && country.trim() && city.trim()) {
      onComplete({ name, gender, country, city });
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-fade-in relative overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-green-100 rounded-br-full -z-0 opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-100 rounded-tl-full -z-0 opacity-50"></div>

        <div className="relative z-10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg transform -rotate-6">
              <Leaf size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">مرحباً بك في EcoSmart</h2>
            <p className="text-gray-500 text-sm mt-2">لنقم بإعداد حسابك للحصول على أفضل تجربة بيئية</p>
          </div>

          {step === 1 ? (
            <div className="space-y-6 animate-fade-in">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ما هو اسمك؟</label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="أدخل اسمك هنا"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الجنس</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setGender('male')}
                    className={`p-4 rounded-xl border-2 transition-all ${gender === 'male' ? 'border-primary bg-purple-50 text-primary' : 'border-gray-100 text-gray-500 hover:bg-gray-50'}`}
                  >
                    ذكر
                  </button>
                  <button
                    onClick={() => setGender('female')}
                    className={`p-4 rounded-xl border-2 transition-all ${gender === 'female' ? 'border-secondary bg-pink-50 text-secondary' : 'border-gray-100 text-gray-500 hover:bg-gray-50'}`}
                  >
                    أنثى
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الدولة</label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="مثال: المملكة العربية السعودية"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">المدينة</label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="مثال: الرياض"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex gap-3">
             {step === 2 && (
                <button
                    onClick={() => setStep(1)}
                    className="px-6 py-3 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                >
                    <ArrowLeft className="rtl:rotate-180" size={20} />
                </button>
             )}
            <button
              onClick={handleNext}
              disabled={step === 1 ? !name : (!country || !city)}
              className="flex-1 bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:shadow-none"
            >
              {step === 1 ? 'التالي' : 'ابدأ الرحلة'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
