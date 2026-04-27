import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Scan from './pages/Scan';
import Success from './pages/Success';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminPartnerCompanies from './pages/AdminPartnerCompanies';
import AdminCompanyDetail from './pages/AdminCompanyDetail';
import PartnerSignup from './pages/PartnerSignup';
import CompanyAdminDashboard from './pages/CompanyAdminDashboard';

export default function App() {
  return (
    <LanguageProvider>
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/partner-signup" element={<PartnerSignup />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/success" element={<Success />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/company-admin" element={<CompanyAdminDashboard />} />
          <Route path="/admin/companies" element={<AdminPartnerCompanies />} />
          <Route path="/admin/companies/:id" element={<AdminCompanyDetail />} />
        </Routes>
      </Layout>
    </Router>
    </LanguageProvider>
  );
}
