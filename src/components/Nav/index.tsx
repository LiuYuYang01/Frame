import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import LogoSvg from '/icon.svg';

interface NavItem {
  key: string;
  label: string;
  path: string;
}

export default () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems: NavItem[] = useMemo(
    () => [
      { key: 'album', label: '相册', path: '/' },
      { key: 'timeline', label: '时间线', path: '/timeline' },
      { key: 'footprint', label: '足迹', path: '/footprint' },
    ],
    []
  );

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
      <div className="flex items-center gap-4 min-w-[300px] px-5 py-1.5 bg-white/10 text-white rounded-full backdrop-blur-xl border border-white/15 shadow-lg shadow-blue-500/20">
        <img loading="lazy" decoding="async" src={LogoSvg} alt="logo" className="w-6 h-6" />

        <span className="w-px h-8 bg-white/15" />

        <div className="flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.path)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
