// @ts-nocheck
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X, Shield, HelpCircle, FileText, ChevronDown, Zap, Music, BarChart3 } from 'lucide-react';
import auth from '@/lib/shared/kliv-auth.js';
import ThemeToggle from '@/components/ThemeToggle';
import { LanguageToggle, useLang } from '@/lib/i18n';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface User {
  uuid: string;
  email: string;
  name?: string;
}

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  const { t } = useLang();

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = await auth.getUser();
      setUser(currentUser);
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    setUser(null);
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-[#150730] via-[#1e0a42] to-[#2b0d4e] backdrop-blur-xl border-b border-purple-400/25 shadow-lg shadow-purple-950/40 relative">
      <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTQwIDBMMCAwTDAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiLz48L3N2Zz4=')] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              {/* Logo glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
              <img 
                src="/content/covers/royal_banjara_text_round (1).gif" 
                alt="Royal Banjara Studios" 
                className="relative w-12 h-12 object-contain group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 rounded-full"
              />
            </div>
            <span className="font-display font-bold text-xl text-purple-200 group-hover:text-white transition-colors duration-300">
              Royal Banjara Studio
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-200 hover:text-white transition-colors relative group px-3 py-2 rounded-lg hover:bg-white/10 font-medium">
              {t('Navbar.home')}
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-3/4 transition-all duration-300 rounded-full" />
            </Link>
            <Link to="/features" className="text-gray-200 hover:text-white transition-colors relative group px-3 py-2 rounded-lg hover:bg-white/10 font-medium">
              {t('Navbar.features')}
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-3/4 transition-all duration-300 rounded-full" />
            </Link>
            <Link to="/pricing" className="text-gray-200 hover:text-white transition-colors relative group px-3 py-2 rounded-lg hover:bg-white/10 font-medium">
              {t('Navbar.pricing')}
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-3/4 transition-all duration-300 rounded-full" />
            </Link>
            <Link to="/takedown-pay" data-testid="menu-takedown-pay" className="px-3 py-1.5 rounded-full font-bold text-black bg-gradient-to-r from-amber-300 to-yellow-500 hover:scale-105 transition shadow-lg shadow-amber-500/30">
              🛡️ Takedown Pay
            </Link>
            
            {/* Support Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors">
                <HelpCircle className="w-4 h-4" />
                {t('Navbar.support')}
                <ChevronDown className="w-3 h-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-gray-900/95 backdrop-blur-lg border-white/10">
                <DropdownMenuItem asChild>
                  <Link to="/help" className="flex items-center gap-2 cursor-pointer">
                    <HelpCircle className="w-4 h-4" />
                    {t('Navbar.help-center')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/contact" className="flex items-center gap-2 cursor-pointer">
                    <FileText className="w-4 h-4" />
                    {t('Navbar.contact-us')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem asChild>
                  <Link to="/privacy" className="flex items-center gap-2 cursor-pointer">
                    <Shield className="w-4 h-4" />
                    {t('Navbar.privacy')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/terms" className="flex items-center gap-2 cursor-pointer">
                    <FileText className="w-4 h-4" />
                    {t('Navbar.terms')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/content-policy" className="flex items-center gap-2 cursor-pointer">
                    <FileText className="w-4 h-4" />
                    {t('Navbar.content-policy')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/takedown-policy" className="flex items-center gap-2 cursor-pointer">
                    <FileText className="w-4 h-4" />
                    Takedown Policy
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link to="/admin/login" className="text-gray-200 hover:text-white transition-colors flex items-center gap-1 relative group px-3 py-2 rounded-lg hover:bg-white/10 font-medium">
              <Shield className="w-4 h-4" />
              {t('Navbar.admin')}
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-purple-400 to-pink-400 group-hover:w-3/4 transition-all duration-300 rounded-full" />
            </Link>
            <ThemeToggle />
            <LanguageToggle />
            {user ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" className="text-gray-300 hover:text-white dark:text-gray-300 dark:hover:text-white hover:scale-105 transition-transform">
                    {t('Navbar.dashboard')}
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10 hover:scale-105 transition-all duration-300"
                >
                  {t('Navbar.sign-out')}
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-gray-300 hover:text-white dark:text-gray-300 dark:hover:text-white hover:scale-105 transition-transform">
                    {t('Navbar.sign-in')}
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300">
                    {t('Navbar.get-started')}
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-gray-300 hover:text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-gradient-to-b from-[#1e0a42] to-[#150730] backdrop-blur-xl border-t border-purple-400/25 max-h-[calc(100vh-64px)] overflow-y-auto animate-fadeIn">
          <div className="px-4 py-4 space-y-3 pb-20">
            <Link 
              to="/" 
              className="block text-gray-300 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              {t('Navbar.home')}
            </Link>
            <Link 
              to="/features" 
              className="block text-gray-300 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              {t('Navbar.features')}
            </Link>
            <Link 
              to="/pricing" 
              className="block text-gray-300 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              {t('Navbar.pricing')}
            </Link>
            <Link to="/takedown-pay" data-testid="menu-takedown-pay-mobile" className="block font-bold text-amber-300 py-2" onClick={() => setIsMenuOpen(false)}>
              🛡️ Takedown Payment
            </Link>

            {/* Mobile Support Links */}
            <div className="py-2 space-y-2">
              <p className="text-gray-500 text-sm font-medium">{t('Navbar.support')}</p>
              <Link 
                to="/help" 
                className="block text-gray-300 hover:text-white py-1 pl-2"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('Navbar.help-center')}
              </Link>
              <Link 
                to="/contact" 
                className="block text-gray-300 hover:text-white py-1 pl-2"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('Navbar.contact-us')}
              </Link>
            </div>
            {/* Mobile Legal Links */}
            <div className="py-2 space-y-2">
              <p className="text-gray-500 text-sm font-medium">{t('Navbar.terms')}</p>
              <Link 
                to="/privacy" 
                className="block text-gray-300 hover:text-white py-1 pl-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Privacy Policy
              </Link>
              <Link 
                to="/terms" 
                className="block text-gray-300 hover:text-white py-1 pl-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Terms of Service
              </Link>
              <Link 
                to="/content-policy" 
                className="block text-gray-300 hover:text-white py-1 pl-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Content Policy
              </Link>
              <Link to="/takedown-policy" className="block text-gray-300 hover:text-white py-1 pl-2" onClick={() => setIsMenuOpen(false)}>
                Takedown Policy
              </Link>
            </div>
            <Link 
              to="/admin/login" 
              className="flex items-center gap-2 text-gray-300 hover:text-white py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              <Shield className="w-4 h-4" />
              Admin
            </Link>
            <div className="py-2">
              <ThemeToggle />
            </div>
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Button className="w-full" variant="ghost">{t('Navbar.dashboard')}</Button>
                </Link>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                >
                  {t('Navbar.sign-out')}
                </Button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Button className="w-full" variant="ghost">{t('Navbar.sign-in')}</Button>
                </Link>
                <Link 
                  to="/register" 
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg hover:shadow-purple-500/20 transition-all">
                    {t('Navbar.get-started')}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
