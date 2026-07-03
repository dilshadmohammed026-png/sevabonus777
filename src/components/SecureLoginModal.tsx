import React, { useState } from "react";
import { X, Key, Crown, ShieldCheck, Mail, User, Sparkles } from "lucide-react";
import { SuperAdminAccount } from "../types";

interface SecureLoginModalProps {
  onClose: () => void;
  onLogin: (email: string, pass: string, remember: boolean) => Promise<boolean>;
  superAdmin: SuperAdminAccount | null;
  onRegisterSuperAdmin: (newAdmin: SuperAdminAccount) => Promise<void>;
  currentLanguage: string;
}

export const SecureLoginModal: React.FC<SecureLoginModalProps> = ({
  onClose,
  onLogin,
  superAdmin,
  onRegisterSuperAdmin,
  currentLanguage
}) => {
  // Login states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [rememberLogin, setRememberLogin] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Setup wizard states (for first-time super admin)
  const [regSiteName, setRegSiteName] = useState("SEVA BONUS 777");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirmPass, setRegConfirmPass] = useState("");
  const [regError, setRegError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  const isFirstTime = !superAdmin || !superAdmin.isRegistered;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginEmail.trim() || !loginPass.trim()) {
      setLoginError("Please enter both email and password.");
      return;
    }

    setIsLoggingIn(true);
    try {
      const success = await onLogin(loginEmail.trim(), loginPass, rememberLogin);
      if (success) {
        onClose();
      } else {
        setLoginError("Invalid administrator credentials. Access Denied.");
      }
    } catch (err) {
      setLoginError("An error occurred during authentication.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");

    if (!regName.trim() || !regEmail.trim() || !regPass.trim()) {
      setRegError("Please fill out all setup fields.");
      return;
    }
    if (regPass !== regConfirmPass) {
      setRegError("Passwords do not match.");
      return;
    }
    if (regPass.length < 8) {
      setRegError("Password must be at least 8 characters for security.");
      return;
    }

    setIsRegistering(true);
    try {
      const newAdminAccount: SuperAdminAccount = {
        id: "admin_" + Date.now(),
        adminName: regName,
        username: regName,
        email: regEmail.trim(),
        password: regPass,
        siteName: regSiteName,
        isRegistered: true,
        passwordHash: regPass,
        createdAt: new Date().toISOString()
      };

      await onRegisterSuperAdmin(newAdminAccount);
      onClose();
    } catch (err) {
      setRegError("Failed to initiate setup. Please verify system permissions.");
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto bg-black/90 backdrop-blur-md">
      <div onClick={onClose} className="fixed inset-0 cursor-default" />
      
      {isFirstTime ? (
        /* Setup Wizard (Only shown when no superadmin is configured) */
        <div className="relative w-full max-w-lg rounded-3xl border border-emerald-500/20 bg-zinc-950 p-8 text-white shadow-2xl z-10 animate-fade-in animate-scale-up">
          <button onClick={onClose} className="absolute top-5 right-5 text-zinc-500 hover:text-white transition-colors cursor-pointer" aria-label="Close modal">
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-amber-400 mb-4 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <Crown className="h-7 w-7 text-amber-400 fill-amber-400/10" />
            </div>
            <h3 className="font-outfit text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-white uppercase tracking-widest leading-none">
              SECURE PLATFORM SETUP
            </h3>
            <p className="mt-2.5 text-[10px] text-zinc-400 uppercase tracking-widest max-w-xs font-bold leading-relaxed">
              Create the primary Administrator Account. This setup wizard will be disabled permanently after registration.
            </p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="mt-8 flex flex-col gap-4">
            <div>
              <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                Website / Platform Brand Name
              </label>
              <input
                type="text"
                required
                value={regSiteName}
                onChange={(e) => setRegSiteName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-3 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-bold"
              />
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                Super Admin Display Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Dilshad Mohammed"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900/60 pl-11 pr-4 py-3 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                Super Admin Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  placeholder="admin@sevabonus777.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900/60 pl-11 pr-4 py-3 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Secure Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-3 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={regConfirmPass}
                  onChange={(e) => setRegConfirmPass(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-3 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all"
                />
              </div>
            </div>

            {regError && (
              <div className="rounded-xl bg-red-950/20 border border-red-500/20 p-3.5 text-xs text-red-400 font-bold tracking-wider uppercase text-[10px]">
                ⚠️ {regError}
              </div>
            )}

            <button
              type="submit"
              disabled={isRegistering}
              className="mt-3 w-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 py-3.5 text-xs font-black uppercase tracking-widest text-black shadow-lg shadow-amber-500/10 cursor-pointer transition-all hover:scale-102 flex items-center justify-center gap-2"
            >
              {isRegistering ? (
                <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Register Super Administrator</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* Standard Login Panel */
        <div className="relative w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-8 text-white shadow-2xl z-10 animate-fade-in animate-scale-up">
          <button onClick={onClose} className="absolute top-5 right-5 text-zinc-500 hover:text-white transition-colors cursor-pointer" aria-label="Close modal">
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-amber-400 mb-4 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
              <Key className="h-5.5 w-5.5" />
            </div>
            <h3 className="font-outfit text-lg font-black text-white uppercase tracking-widest">
              ADMINISTRATIVE LOG GATEWAY
            </h3>
            <p className="mt-1.5 text-[9px] text-zinc-400 uppercase tracking-widest font-bold">
              Access limited to verified administrators only.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-6 flex flex-col gap-4">
            <div>
              <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                Admin User ID / Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600" />
                <input
                  type="email"
                  required
                  placeholder="admin@sevabonus777.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/5 bg-zinc-900/40 pl-11 pr-4 py-3.5 text-xs text-white placeholder-zinc-800 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                Security Access Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-xl border border-white/5 bg-zinc-900/40 px-4 py-3.5 text-xs text-white placeholder-zinc-800 outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-bold"
              />
            </div>

            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberLogin}
                  onChange={(e) => setRememberLogin(e.target.checked)}
                  className="rounded border-zinc-800 bg-zinc-900 text-amber-400 focus:ring-amber-500 h-4 w-4"
                />
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-black">Remember Session</span>
              </label>
            </div>

            {loginError && (
              <div className="rounded-xl bg-red-950/20 border border-red-500/20 p-3.5 text-xs text-red-400 font-bold tracking-wider uppercase text-[10px]">
                ❌ {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="mt-3 w-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 py-3.5 text-xs font-black uppercase tracking-widest text-black shadow-lg shadow-amber-500/10 cursor-pointer transition-all hover:scale-102 flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Authenticate Session</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
