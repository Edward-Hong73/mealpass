import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Building2, User, Phone, ClipboardList, Plus, ChevronLeft, RefreshCw, Trash2, Mail, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import SettingsButton from '../components/SettingsButton';

export default function AdminCompanies() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    reg_number: '',
    representative: '',
    address: '',
    tax_email: '',
    contact_person: '',
    contact_phone: '',
  });

  const fetchCompanies = async () => {
    try {
      const { data, error } = await supabase
        .from('companies_mealpass')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setCompanies(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase
        .from('companies_mealpass')
        .insert([formData]);
      if (error) throw error;

      setFormData({ name: '', reg_number: '', representative: '', address: '', tax_email: '', contact_person: '', contact_phone: '' });
      setIsAdding(false);
      fetchCompanies();
      alert(t('registerSuccess'));
    } catch (err: any) {
      alert(t('registerError') + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t('deleteConfirm'))) return;
    try {
      const { error } = await supabase.from('companies_mealpass').delete().eq('id', id);
      if (error) throw error;
      fetchCompanies();
    } catch (err: any) {
      alert(t('deleteError'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="p-4 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/admin')} className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">{t('companiesTitle')}</h1>
        </div>
        <SettingsButton />
      </header>

      <div className="p-6 space-y-6">
        {/* Statistics Header */}
        <div className="flex justify-between items-end px-1">
          <div>
            <p className="text-xs font-black text-brand uppercase tracking-[0.2em] leading-none mb-2">{t('supplierNetwork')}</p>
            <h2 className="text-4xl font-black text-gray-900">{companies.length}</h2>
          </div>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-2 bg-brand text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-brand/20 hover:scale-105 active:scale-95 transition-all"
          >
            {isAdding ? t('close') : <><Plus size={18} /> {t('registerCompany')}</>}
          </button>
        </div>

        {/* Add Form */}
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card space-y-6 border-none shadow-2xl shadow-gray-200/50"
          >
            <div className="flex items-center gap-3 border-b border-gray-50 pb-4 mb-2">
              <div className="p-2 bg-brand/5 rounded-lg text-brand"><Plus size={20} /></div>
              <h3 className="font-bold text-gray-800">{t('registerNewSupplier')}</h3>
            </div>

            <form onSubmit={handleAddCompany} className="space-y-5">
              <InputField
                label={t('companyNameLabel')}
                icon={<Building2 size={18} />}
                value={formData.name}
                onChange={(e: any) => setFormData({...formData, name: e.target.value})}
                placeholder={t('companyNameFull')}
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
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label={t('contactPersonLabel')}
                  icon={<User size={18} />}
                  value={formData.contact_person}
                  onChange={(e: any) => setFormData({...formData, contact_person: e.target.value})}
                  placeholder={t('contactPersonPlaceholder')}
                />
                <InputField
                  label={t('contactPhoneLabel')}
                  icon={<Phone size={18} />}
                  value={formData.contact_phone}
                  onChange={(e: any) => setFormData({...formData, contact_phone: e.target.value})}
                  placeholder={t('contactPhonePlaceholder')}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary font-bold py-4 mt-2"
              >
                {loading ? t('registeringCompany') : t('completeRegister')}
              </button>
            </form>
          </motion.div>
        )}

        {/* Company List */}
        <div className="space-y-4">
          {loading && companies.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
               <RefreshCw className="animate-spin mx-auto mb-2" size={32} />
               {t('loading')}
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-[32px] border-2 border-dashed border-gray-100 text-gray-400 px-10">
              <Building2 size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-bold">{t('noCompanies')}</p>
              <p className="text-sm mt-1">{t('noCompaniesHint')}</p>
            </div>
          ) : (
            companies.map((company) => (
              <div key={company.id} className="card group relative hover:border-brand cursor-pointer transition-all p-0 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-brand/5 border-gray-50">
                <div
                  onClick={() => navigate(`/admin/companies/${company.id}`)}
                  className="p-6"
                >
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
                        <Building2 size={24} />
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 text-lg tracking-tight">{company.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md font-bold uppercase">BRN</span>
                          <p className="text-xs text-brand font-bold">{company.reg_number || t('notEntered')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50 text-xs font-bold">
                    <div className="flex items-center gap-2.5 text-gray-500">
                      <div className="p-1.5 bg-gray-50 rounded-lg"><User size={12} className="text-gray-400" /></div>
                      <span>{company.contact_person || t('notAssigned')}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-gray-500">
                      <div className="p-1.5 bg-gray-50 rounded-lg"><Phone size={12} className="text-gray-400" /></div>
                      <span>{company.contact_phone || t('none')}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(company.id);
                  }}
                  className="absolute top-6 right-6 p-2 text-gray-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all z-20"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function InputField({ label, icon, ...props }: any) {
  return (
    <div className="space-y-1.5 text-left">
      <label className="text-[11px] font-black text-gray-400 ml-1 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300">
          {icon}
        </div>
        <input
          {...props}
          className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand/10 focus:border-brand transition-all outline-none text-sm font-bold placeholder:text-gray-300"
        />
      </div>
    </div>
  );
}
