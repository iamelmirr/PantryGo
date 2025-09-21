import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  ChefHat, 
  ShoppingCart, 
  User 
} from 'lucide-react';

const navItems = [
  {
    path: '/',
    label: 'Smočnica',
    icon: Home,
  },
  {
    path: '/recipes',
    label: 'Recepti',
    icon: ChefHat,
  },
  {
    path: '/shopping',
    label: 'Kupnja',
    icon: ShoppingCart,
  },
  {
    path: '/profile',
    label: 'Profil',
    icon: User,
  },
];

export const BottomNavigation = () => {
  const location = useLocation();

  return (
    <nav className="bottom-nav safe-bottom">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item touch-target ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span className="text-xs mt-1 font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};