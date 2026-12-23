import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  GitBranch,
  ListTodo,
  Cpu,
  Settings,
} from 'lucide-react';
import { Drawer } from '../ui/Drawer';

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {

  const navItems = [
    { path: '/repositories', label: 'Repositories', icon: <GitBranch className="w-5 h-5" /> },
    { path: '/queue', label: 'Queue Monitor', icon: <ListTodo className="w-5 h-5" /> },
    { path: '/workers', label: 'Workers', icon: <Cpu className="w-5 h-5" /> },
    { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="NexusFlow Navigation" position="left">
      <nav className="space-y-1 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`
            }
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </Drawer>
  );
};
