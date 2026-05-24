import React from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, LogIn, User, LogOut, Briefcase, Heart, Star } from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white shadow-md border-b-2 border-slate-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="bg-primary p-1.5 rounded-lg group-hover:bg-primary-dark transition-colors shadow-sm">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900 uppercase">
              HH<span className="text-primary">.ru</span>
            </span>
          </Link>

          <nav className="flex items-center space-x-2 md:space-x-4">
            <Link 
              to="/" 
              className="px-4 py-2 rounded-xl text-slate-900 hover:text-primary hover:bg-primary/5 transition-all flex items-center gap-2 font-black text-sm"
            >
              <Search className="w-5 h-5 stroke-[3px] text-slate-900" />
              <span className="hidden sm:inline">Поиск</span>
            </Link>
            
            {user ? (
              <>
                <Link 
                  to="/profile" 
                  className="px-4 py-2 rounded-xl text-slate-900 hover:text-primary hover:bg-primary/5 transition-all flex items-center gap-2 font-black text-sm"
                >
                  <Star className="w-5 h-5 stroke-[3px] text-slate-900" />
                  <span className="hidden sm:inline">Рекомендации</span>
                </Link>
                <Link 
                  to="/favorites" 
                  className="px-4 py-2 rounded-xl text-slate-900 hover:text-primary hover:bg-primary/5 transition-all flex items-center gap-2 font-black text-sm"
                >
                  <Heart className="w-5 h-5 stroke-[3px] text-slate-900" />
                  <span className="hidden sm:inline">Избранное</span>
                </Link>
                <div className="h-8 w-px bg-slate-300 mx-1 hidden sm:block"></div>
                <Link 
                  to="/profile" 
                  className="px-4 py-2 rounded-xl text-slate-900 hover:text-primary hover:bg-primary/5 transition-all flex items-center gap-2 font-black text-sm bg-slate-100 sm:bg-transparent"
                >
                  <User className="w-5 h-5 stroke-[3px] text-slate-900" />
                  <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl text-slate-900 hover:text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-200"
                  title="Выйти"
                >
                  <LogOut className="w-6 h-6 stroke-[2.5px]" />
                </button>
              </>
            ) : (
              <Link to="/login" className="bg-primary text-white px-6 py-2.5 rounded-xl hover:bg-primary-dark shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all flex items-center gap-2 font-black text-sm uppercase tracking-wide">
                <LogIn className="w-4 h-4 stroke-[3px]" />
                <span>Войти</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>© 2026 HH.ru Clone project. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
