import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Scan, PieChart } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, toggleLang, t } = useLanguage();

  const [role, setRole] = useState<string | null>(() => localStorage.getItem('mealpass_user_role'));

  useEffect(() => {
    if (role) return;
    const detectRole = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: partnerProfile } = await supabase
        .from('partner_profiles_mealpass')
        .select('id')
        .eq('id', session.user.id)
        .single();

      if (partnerProfile) {
        localStorage.setItem('mealpass_user_role', 'partner');
        setRole('partner');
        return;
      }

      const { data: userProfile } = await supabase
        .from('profiles_mealpass')
        .select('is_company_admin')
        .eq('id', session.user.id)
        .single();

      const detected = userProfile?.is_company_admin ? 'company_admin' : 'employee';
      localStorage.setItem('mealpass_user_role', detected);
      setRole(detected);
    };
    detectRole();
  }, [role]);

  const adminPath = role === 'partner' ? '/admin' : role === 'company_admin' ? '/company-admin' : null;

  const navItems = [
    { icon: Home, label: t('navHome'), path: '/' },
    { icon: Scan, label: t('navScan'), path: '/scan' },
    ...(adminPath ? [{ icon: PieChart, label: t('navAdmin'), path: adminPath }] : []),
  ];

  const isAuthPage = ['/login', '/signup', '/partner-signup'].includes(location.pathname);

  const LangToggle = () => (
    <button
      onClick={toggleLang}
      className="fixed top-3 right-3 z-[100] bg-white border border-gray-200 text-xs font-black text-gray-500 px-2.5 py-1.5 rounded-xl shadow-md hover:border-brand hover:text-brand transition-colors"
    >
      {lang === 'ko' ? 'EN' : '한'}
    </button>
  );

  if (isAuthPage) {
    return (
      <>
        <LangToggle />
        {children}
      </>
    );
  }

  return (
    <>
      <LangToggle />
      <div className="min-h-screen flex flex-col max-w-md mx-auto bg-white shadow-xl relative">
        {/* Header */}
        <header className="p-4 flex items-center justify-between border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <img src="/logo.png" alt="Meal Pass Logo" className="w-8 h-8 object-contain" />
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">{t('appName')}</h1>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 flex justify-around items-center h-16 px-4 pb-safe z-20">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  isActive ? 'text-brand' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
