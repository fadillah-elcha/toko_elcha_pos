/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Lock, Mail, User as UserIcon, Shield, ShieldCheck, Eye, EyeOff, KeyRound, ArrowRight, ShoppingCart } from 'lucide-react';

interface AuthPageProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
  onRegisterSuccess: (newUser: User) => void;
}

export default function AuthPage({ users, onLoginSuccess, onRegisterSuccess }: AuthPageProps) {
  const [isLoginView, setIsLoginView] = useState(true);

  // Form State - Login
  const [loginIdentifier, setLoginIdentifier] = useState(''); // email or username
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Form State - Register
  const [regFullName, setRegFullName] = useState('');
  const [regIdentifier, setRegIdentifier] = useState(''); // email/username combined or separate. Let's make separate username & email to meet specs: "Nama Lengkap, Email/Username, Password, Konfirmasi Password, dan Pilihan Role"
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('KASIR');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Error & Status States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handles Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setErrorMsg('Tolong masukkan Username/Email dan Kata Sandi.');
      return;
    }

    // Find user by username or email
    const foundUser = users.find(
      u => (u.username.toLowerCase() === loginIdentifier.toLowerCase().trim() || 
            (u.email && u.email.toLowerCase() === loginIdentifier.toLowerCase().trim())) && 
           u.password === loginPassword
    );

    if (foundUser) {
      setSuccessMsg(`Selamat datang kembali, ${foundUser.name}!`);
      setTimeout(() => {
        onLoginSuccess(foundUser);
      }, 800);
    } else {
      setErrorMsg('Username/Email atau Password salah. Silakan coba lagi.');
    }
  };

  // Handles Registration with validations!
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // --- VALIDATION RULES ---
    // 1. Check all required fields
    if (!regFullName.trim() || !regIdentifier.trim() || !regEmail.trim() || !regPassword || !regConfirmPassword) {
      setErrorMsg('Seluruh kolom input wajib diisi.');
      return;
    }

    // 2. Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail.trim())) {
      setErrorMsg('Format alamat Email tidak valid (harus mengandung @ dan domain yang benar).');
      return;
    }

    // 3. Username length
    if (regIdentifier.trim().length < 4) {
      setErrorMsg('Username minimal harus 4 karakter.');
      return;
    }

    // 4. Password matching validation
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Password dan Konfirmasi Password tidak cocok!');
      return;
    }

    // 5. Password strength
    if (regPassword.length < 6) {
      setErrorMsg('Kata Sandi minimal harus 6 karakter.');
      return;
    }

    // 6. Username/Email availability check
    const isUsernameTaken = users.some(u => u.username.toLowerCase() === regIdentifier.toLowerCase().trim());
    const isEmailTaken = users.some(u => u.email && u.email.toLowerCase() === regEmail.toLowerCase().trim());

    if (isUsernameTaken) {
      setErrorMsg('Username sudah terdaftar, silakan pilih username lain.');
      return;
    }
    if (isEmailTaken) {
      setErrorMsg('Email sudah terdaftar, silakan gunakan email lain atau login.');
      return;
    }

    // Successful registration simulation with standard avatar
    const randomId = 'usr-' + Math.floor(1000 + Math.random() * 9000);
    const avatars = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80'
    ];
    const chosenAvatar = avatars[Math.floor(Math.random() * avatars.length)];

    const newUser: User = {
      id: randomId,
      name: regFullName.trim(),
      username: regIdentifier.trim().toLowerCase(),
      email: regEmail.trim().toLowerCase(),
      password: regPassword, // Simulated hashing (standard storage)
      role: regRole,
      avatar: chosenAvatar,
      active: true
    };

    setSuccessMsg('Pendaftaran Berhasil! Mengalihkan ke Dashboard...');
    setTimeout(() => {
      onRegisterSuccess(newUser);
    }, 1200);
  };

  return (
    <div id="auth-page-container" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased text-slate-800">
      
      {/* Top Brand Centered logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <div className="inline-flex p-3 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-200/50 mx-auto">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none">
          TOKO ELCHA
        </h2>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
          Sistem Informasi Point of Sale Terintegrasi
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-100/70 border border-slate-100 rounded-2xl sm:px-10 relative overflow-hidden">
          
          {/* Animated decorative top bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>

          {/* View Toggle tabs */}
          <div className="flex border-b border-slate-100 pb-4 mb-6">
            <button
              id="auth-tab-login"
              onClick={() => {
                setIsLoginView(true);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 text-center pb-2 text-xs font-black tracking-wider uppercase transition-colors cursor-pointer ${
                isLoginView ? 'text-emerald-600 border-b-2 border-emerald-500' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Masuk (Login)
            </button>
            <button
              id="auth-tab-register"
              onClick={() => {
                setIsLoginView(false);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 text-center pb-2 text-xs font-black tracking-wider uppercase transition-colors cursor-pointer ${
                !isLoginView ? 'text-emerald-600 border-b-2 border-emerald-500' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {/* Feedback messages */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs font-semibold flex items-start space-x-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <span className="shrink-0 w-2 h-2 rounded-full bg-rose-500 mt-1.5"></span>
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-xs font-semibold flex items-start space-x-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <span className="shrink-0 w-2 h-2 rounded-full bg-emerald-500 mt-1.5"></span>
              <span>{successMsg}</span>
            </div>
          )}

          {/* Forms Section */}
          {isLoginView ? (
            /* LOGIN FORM VIEW */
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Username / Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="login-username-input"
                    type="text"
                    required
                    placeholder="Masukkan username atau email"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Kata Sandi (Password)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    id="login-password-input"
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    placeholder="Masukkan kata sandi akun"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all cursor-pointer items-center space-x-1"
                >
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Demarcation switcher */}
              <p className="text-center text-[11px] text-slate-400 pt-2 font-medium">
                Belum terdaftar?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsLoginView(false);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-emerald-600 font-bold hover:underline cursor-pointer"
                >
                  Buat akun baru sekarang
                </button>
              </p>
            </form>
          ) : (
            /* REGISTRATION FORM VIEW */
            <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
              
              {/* Nama Lengkap */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Nama Lengkap *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    id="register-fullname"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium"
                  />
                </div>
              </div>

              {/* Username & Email */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Username *</label>
                  <input
                    id="register-username"
                    type="text"
                    required
                    placeholder="budi_kasir"
                    value={regIdentifier}
                    onChange={(e) => setRegIdentifier(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Alamat Email *</label>
                  <input
                    id="register-email"
                    type="email"
                    required
                    placeholder="budi@email.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium"
                  />
                </div>
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Kata Sandi *</label>
                  <input
                    id="register-password"
                    type="password"
                    required
                    placeholder="Min. 6 karakter"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Konfirmasi Sandi *</label>
                  <input
                    id="register-confirm-password"
                    type="password"
                    required
                    placeholder="Ketik ulang"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-xs font-medium"
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Pilihan Role Akses *</label>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    id="role-kasir-btn"
                    type="button"
                    onClick={() => setRegRole('KASIR')}
                    className={`p-2.5 border rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                      regRole === 'KASIR'
                        ? 'border-emerald-500 bg-emerald-50/55 text-emerald-700 font-bold'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>Kasir POS</span>
                  </button>
                  <button
                    id="role-admin-btn"
                    type="button"
                    onClick={() => setRegRole('ADMIN')}
                    className={`p-2.5 border rounded-xl flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                      regRole === 'ADMIN'
                        ? 'border-emerald-500 bg-emerald-50/55 text-emerald-700 font-bold'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Admin Toko</span>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="register-submit-btn"
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all cursor-pointer items-center space-x-1"
                >
                  <span>Daftar Akun Baru</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Redirect to login */}
              <p className="text-center text-[11px] text-slate-400 pt-1 font-medium">
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsLoginView(true);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className="text-emerald-600 font-bold hover:underline cursor-pointer"
                >
                  Masuk Sekarang
                </button>
              </p>
            </form>
          )}

        </div>

        {/* Demo Account Reference Panel */}
        <div className="mt-4 bg-white/80 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-4 shadow-sm text-[11px] text-slate-500 space-y-2">
          <div className="flex items-center space-x-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
            <KeyRound className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Informasi Akun Demo Toko</span>
          </div>
          <p className="text-slate-400">Silakan gunakan kredensial demo berikut untuk menguji berbagai perizinan role:</p>
          <div className="grid grid-cols-2 gap-3 text-[10px] leading-relaxed pt-1 border-t border-slate-100">
            <div>
              <p className="font-bold text-slate-700">Level: ADMIN (Ahmad)</p>
              <p className="font-mono bg-slate-100/60 p-1 rounded mt-0.5 select-all">User: ahmad_admin</p>
              <p className="font-mono bg-slate-100/60 p-1 rounded mt-0.5 select-all">Pass: admin123</p>
            </div>
            <div>
              <p className="font-bold text-slate-700">Level: KASIR (Budi)</p>
              <p className="font-mono bg-slate-100/60 p-1 rounded mt-0.5 select-all">User: budi_kasir</p>
              <p className="font-mono bg-slate-100/60 p-1 rounded mt-0.5 select-all">Pass: kasir123</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
