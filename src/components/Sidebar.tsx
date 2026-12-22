import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Layers, 
  Receipt, 
  Sun, 
  Moon, 
  Printer,
  Menu,
  X,
  type LucideIcon 
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export function Sidebar() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return document.documentElement.classList.contains('dark');
  });

  // Estado para controlar la apertura del menú en dispositivos móviles
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);

  const toggleTheme = (): void => {
    if (document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const navItems: NavItem[] = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/pedidos', label: 'Pedidos', icon: ShoppingCart },
    { to: '/servicios', label: 'Servicios', icon: Layers },
    { to: '/caja', label: 'Caja', icon: Receipt },
  ];

  return (
    <>
      {/* Botón hamburguesa flotante exclusivo para mobile/pantallas chicas */}
      <button
        onClick={() => setIsOpenMobile(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 shadow-md cursor-pointer"
        aria-label="Abrir menú"
      >
        <Menu size={22} />
      </button>

      {/* Backdrop oscuro translúcido para mobile cuando el menú está abierto */}
      {isOpenMobile && (
        <div 
          onClick={() => setIsOpenMobile(false)}
          className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar principal responsive */}
      <aside className={`
        group peer fixed top-0 left-0 h-screen z-50 flex flex-col justify-between shadow-xl overflow-hidden
        bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 ease-in-out
        /* En mobile: se oculta a la izquierda (-translate-x-full) o se muestra con w-64 si isOpenMobile es true */
        ${isOpenMobile ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'} 
        /* En desktop (md): ancho fijo de 20 que se expande a 64 al hacer hover */
        w-64 md:w-20 md:hover:w-64
      `}>
        
        <div>
          {/* Cabecera del Sidebar con botón de cierre en mobile */}
          <div className="flex items-center justify-between h-20 px-4">
            <div className="flex items-center gap-4">
              <div className="min-w-12 h-12 rounded-xl bg-orange-500/10 dark:bg-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400 md:group-hover:bg-orange-600 md:group-hover:text-white transition-colors">
                <Printer size={26} />
              </div>
              {/* En mobile siempre visible el texto; en desktop solo al hacer hover */}
              <div className="block md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                <h1 className="font-bold text-gray-900 dark:text-white text-lg leading-tight">DTF Gestión</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Taller Gráfico</p>
              </div>
            </div>

            {/* Botón para cerrar en mobile */}
            <button
              onClick={() => setIsOpenMobile(false)}
              className="md:hidden p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Opciones de navegación */}
          <nav className="px-3 space-y-2 mt-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpenMobile(false)} // Cierra el menú en mobile al navegar
                  className={({ isActive }) =>
                    `flex items-center gap-4 h-12 px-3 rounded-xl transition-all font-medium text-sm whitespace-nowrap ${
                      isActive
                        ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                    }`
                  }
                >
                  <div className="min-w-6 flex justify-center">
                    <Icon size={22} />
                  </div>
                  <span className="block md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Botón de Modo Oscuro/Claro */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-800">
          <button
            onClick={toggleTheme}
            type="button"
            className="w-full flex items-center gap-4 h-12 px-3 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-all whitespace-nowrap cursor-pointer"
            title="Cambiar modo oscuro"
          >
            <div className="min-w-6 flex justify-center">
              {isDarkMode ? <Sun size={22} className="text-amber-400" /> : <Moon size={22} className="text-gray-600" />}
            </div>
            <span className="block md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 font-medium text-sm">
              {isDarkMode ? 'Modo Claro' : 'Modo Oscuro'}
            </span>
          </button>
        </div>

      </aside>
    </>
  );
}