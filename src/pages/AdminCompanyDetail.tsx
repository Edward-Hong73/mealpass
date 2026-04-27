import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Building2, User, Phone, ClipboardList, ChevronLeft, RefreshCw, Mail, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import SettingsButton from '../components/SettingsButton';

export default function AdminCompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    name: '', reg_number: '', representative: '',
    address: '', tax_email: '', contact_person: '', contact_phone: '',
  });

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const { data, error } = await supabase
          .from('companies_mealpass')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        if (data) setFormData({
          ...data,
          representative: data.representative || '',
          address: data.address || '',
          tax_email: data.tax_email || '',
        });
      } catch (err) {
        console.error(err);
        alert(t('loadError'));
        navigate('/admin/companies');
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [id, navigate]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('companies_mealpass')
        .update(formData)
        .eq('id', id);
      if (error) throw error;
      alert(t('updateSuccess'));
      navigate('/admin/companies');
    } catch (err: any) {
      alert(t('updateError') + err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <RefreshCw className="animate-spin text-brand" size={32} />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="p-4 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/admin/companies')} className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">{t('editCompanyTitle')}</h1>
        </div>
        <SettingsButton />
      </header>

      <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card shadow-xl shadow-gray-200/50"
        >
          <div className="flex flex-col items-center mb-8 pt-4">
            <div className="w-20 h-20 bg-brand/5 text-brand rounded-3xl flex items-center justify-center mb-3">
              <Building2 size={40} />
            </div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">{formData.name}</h2>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">{t('basicInfoSection')}</p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xs font-black text-brand uppercase tracking-widest ml-1">{t('basicInfoSection')}</h3>
              <InputField
                label={t('companyNameLabel')}
                icon={<Building2 size={18} />}
                value={formData.name}
                onChange={(e: any) => setFormData({...formData, name: e.target.value})}
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <InputField
                    label={t('bizRegLabel')}
                    icon={<ClipboardList size={18} />}
                    value={formData.reg_number}
                    onChange={(e: any) => setFormData({...formData, reg_number: e.target.value})}
                    placeholder={t('bizRegShort')}
                  />
                  <p className="text-[9px] text-gray-400 mt-1 ml-1 font-medium">{t('bizRegHintShort')}</p>
                </div>
                <InputField
                  label={t('representativeLabel')}
                  icon={<User size={18} />}
                  value={formData.representative}
                  onChange={(e: any) => setFormData({...formData, representative: e.target.value})}
                  placeholder={t('representativeFull')}
                />
              </div>
              <InputField
                label={t('addressLabel')}
                icon={<MapPin size={18} />}
                value={formData.address}
                onChange={(e: any) => setFormData({...formData, address: e.target.value})}
                placeholder={t('addressFull')}
              />
              <InputField
                label={t('taxEmailLabel')}
                icon={<Mail size={18} />}
                value={formData.tax_email}
                onChange={(e: any) => setFormData({...formData, tax_email: e.target.value})}
                placeholder={t('taxEmailPlaceholder')}
                type="email"
              />
            </div>

            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-black text-brand uppercase tracking-widest ml-1">{t('contactSection')}</h3>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label={t('fieldContactPerson')}
                  icon={<User size={18} />}
                  value={formData.contact_person}
                  onChange={(e: any) => setFormData({...formData, contact_person: e.target.value})}
                />
                <InputField
                  label={t('fieldEmergencyPhone')}
                  icon={<Phone size={18} />}
                  value={formData.contact_phone}
                  onChange={(e: any) => setFormData({...formData, contact_phone: e.target.value})}
                />
              </div>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={updating}
                className="w-full btn-primary font-bold py-4 text-lg shadow-xl shadow-brand/20"
              >
                {updating ? t('updatingInfo') : t('saveChanges')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

function InputField({ label, icon, ...props }: any) {
  return (
    <div className="space-y-1.5 text-left">
      <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase tracking-wider">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300">{icon}</div>
        <input
          {...props}
          className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all outline-none text-sm font-medium"
        />
      </div>
    </div>
  );
}
