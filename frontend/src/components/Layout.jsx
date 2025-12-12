import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false); // Trạng thái cho menu mobile

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Bệnh nhân', href: '/patients', icon: '👥' },
    { name: 'Bệnh án', href: '/medical-records', icon: '📋' },
    { name: 'Báo cáo', href: '/reports', icon: '📈' },
  ];

  const NavLink = ({ item, isMobile = false }) => (
    <Link
      key={item.name}
      to={item.href}
      onClick={() => isMobile && setIsMenuOpen(false)} // Đóng menu sau khi click trên mobile
      className={`${
        location.pathname.startsWith(item.href) // Sử dụng startsWith để hỗ trợ route con
          ? 'bg-indigo-700 text-white'
          : 'text-indigo-100 hover:bg-indigo-500'
      } ${isMobile ? 'block w-full text-left' : 'inline-flex items-center'} 
      px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 transition duration-150`}
    >
      <span>{item.icon}</span>
      <span>{item.name}</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-indigo-600 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo và Menu Desktop */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-white text-xl font-bold">Hospital MS</h1>
              </div>
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  {navigation.map((item) => <NavLink key={item.name} item={item} />)}
                </div>
              </div>
            </div>

            {/* Thông tin User và Logout (Desktop) */}
            <div className="hidden md:block">
              <div className="ml-4 flex items-center md:ml-6 space-x-4">
                <div className="text-white text-sm">
                  Xin chào, <span className="font-semibold">{user?.fullname}</span> ({user?.role})
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-indigo-700 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-500 transition duration-150"
                >
                  Đăng xuất
                </button>
              </div>
            </div>

            {/* Hamburger Menu Button (Mobile) */}
            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-indigo-200 hover:text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-indigo-600 focus:ring-white"
              >
                {/* Icon mở/đóng menu */}
                <svg className={`h-6 w-6 ${isMenuOpen ? 'hidden' : 'block'}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <svg className={`h-6 w-6 ${isMenuOpen ? 'block' : 'hidden'}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Content */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navigation.map((item) => (
                <NavLink key={item.name} item={item} isMobile={true} />
              ))}
            </div>
            <div className="pt-4 pb-3 border-t border-indigo-700">
              <div className="flex items-center px-5">
                <div className="flex-shrink-0 bg-white rounded-full p-2">
                    <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium leading-none text-white">{user?.fullname}</div>
                  <div className="text-sm font-medium leading-none text-indigo-200">{user?.role}</div>
                </div>
              </div>
              <div className="mt-3 px-2 space-y-1">
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white hover:bg-indigo-700 transition duration-150"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Nội dung trang */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;