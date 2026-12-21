import {
  ArrowLeftRight,
  CreditCard,
  LayoutGrid,
  Menu,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface MobileNavProps {
  onOpenDrawer: () => void;
}

export function MobileNav({ onOpenDrawer }: MobileNavProps) {
  const { isOwner, anomalies } = useAuth();

  const items = [
    { to: '/dashboard', label: 'Saldo', icon: LayoutGrid },
    { to: '/brilink', label: 'BRILink', icon: CreditCard },
    { to: '/pulsa', label: 'Pulsa', icon: Smartphone },
    isOwner
      ? { to: '/ai-center', label: 'AI Center', icon: Sparkles, badge: anomalies.length }
      : { to: '/mutasi', label: 'Mutasi', icon: ArrowLeftRight },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] px-2 pt-1.5 pb-safe no-print">
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'text-bri-blue bg-bri-light font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -top-1.5 w-6 h-0.5 rounded-full bg-bri-orange" />
                  )}
                  <Icon className="w-[18px] h-[18px]" />
                  <span className="text-[10px] mt-0.5 leading-tight">{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="absolute top-0.5 right-2.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-extrabold font-num flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex flex-col items-center justify-center py-1.5 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-tight">Lainnya</span>
        </button>
      </div>
    </nav>
  );
}
