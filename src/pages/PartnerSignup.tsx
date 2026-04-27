import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Mail, Lock, User, Phone, Building2, ClipboardList, MapPin, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function PartnerSignup() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    companyName: '', regNumber: '', representative: '',
    address: '', contactPhone: '', email: '', password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e: React.FormEvent) => { e.preventDefault(); setStep(2); };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: { data: { role: 'partner', full_name: formData.representative } },
      });
      if (authError) throw authError;

      if (authData.user) {
        const { error: profileError } = await supabase
          .from('partner_profiles_mealpass')
          .insert([{
            id: authData.user.id,
            company_name: formData.companyName,
            reg_number: formData.regNumber,
            representative: formData.representative,
            address: formData.address,
            contact_phone: formData.contactPhone,
            updated_at: new Date().toISOString(),
          }]);
        if (profileError) throw profileError;
      }

      alert(t('partnerSignUpComplete'));
      navigate('/login');
    } catch (err: any) {
      setError(err.message || t('signUpError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 pb-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <img src="/logo.png" alt="Logo" className="w-20 h-20 object-contain" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900">{t('partnerSignUpTitle')}</h1>
            <p className="text-gray-500 text-sm">{t('partnerSignUpSubtitle')}</p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            <div className={`h-1.5 w-12 rounded-full transition-colors ${step >= 1 ? 'bg-brand' : 'bg-gray-200'}`} />
            <div className={`h-1.5 w-12 rounded-full transition-colors ${step >= 2 ? 'bg-brand' : 'bg-gray-200'}`} />
          </div>
        </div>

        <div className="card shadow-sm border border-gray-100 overflow-hidden">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form key="step1" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} onSubmit={handleNext} className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 mb-2">{t('partnerStep1Title')}</h3>
                <div className="space-y-4">
                  <InputField label={t('partnerCompanyName')} name="companyName" value={formData.companyName} onChange={handleChange} icon={<Building2 size={18}/>} placeholder={t('partnerCompanyPlaceholder')} required />
                  <div>
                    <InputField label={t('bizRegNumber')} name="regNumber" value={formData.regNumber} onChange={handleChange} icon={<ClipboardList size={18}/>} placeholder={t('bizRegPlaceholder')} required />
                    <p className="text-[10px] text-gray-400 ml-1.5 mt-1">{t('bizRegHint')}</p>
                  </div>
                  <InputField label={t('representative')} name="representative" value={formData.representative} onChange={handleChange} icon={<User size={18}/>} placeholder={t('representativePlaceholder')} required />
                  <InputField label={t('address')} name="address" value={formData.address} onChange={handleChange} icon={<MapPin size={18}/>} placeholder={t('addressPlaceholder')} required />
                  <div>
                    <InputField label={t('contactPhone')} name="contactPhone" value={formData.contactPhone} onChange={handleChange} icon={<Phone size={18}/>} placeholder={t('phonePlaceholder')} required />
                    <p className="text-[10px] text-gray-400 ml-1.5 mt-1">{t('phoneHint')}</p>
                  </div>
                </div>
                <button type="submit" className="w-full btn-primary font-bold mt-6">
                  {t('nextStep')} <ChevronRight size={20} />
                </button>
              </motion.form>
            ) : (
              <motion.form key="step2" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} onSubmit={handleSignup} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <button type="button" onClick={() => setStep(1)} className="p-1 hover:bg-gray-100 rounded-lg text-gray-400">
                    <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-lg font-bold text-gray-800">{t('partnerStep2Title')}</h3>
                </div>
                <div className="space-y-4">
                  <InputField label={t('emailId')} name="email" type="email" value={formData.email} onChange={handleChange} icon={<Mail size={18}/>} placeholder={t('partnerEmailPlaceholder')} required />
                  <InputField label={t('password')} name="password" type="password" value={formData.password} onChange={handleChange} icon={<Lock size={18}/>} placeholder={t('passwordPlaceholder')} required />
                </div>
                {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">{error}</div>}
                <button type="submit" disabled={loading} className="w-full btn-primary font-bold mt-6">
                  {loading ? t('processing') : t('completePartnerSignUp')}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-gray-500 text-sm">
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="text-brand font-bold hover:underline">{t('signInLink')}</Link>
        </p>
      </motion.div>
    </div>
  );
}

function InputField({ label, icon, ...props }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wider">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">{icon}</div>
        <input {...props} className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all outline-none text-sm" />
      </div>
    </div>
  );
}
