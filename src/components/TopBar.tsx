import React, { forwardRef } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, MoreVertical } from 'lucide-react';

interface TopBarProps { title?: string; subtitle?: string; showBack?: boolean; backButton?: boolean; onBack?: () => void; showMenu?: boolean; onMenu?: () => void; rightContent?: React.ReactNode; variant?: 'default' | 'transparent'; }

export const TopBar = forwardRef<HTMLDivElement, TopBarProps>(function TopBar({ title, subtitle, showBack = false, backButton = false, onBack, showMenu = false, onMenu, rightContent, variant = 'default' }, ref) {
  const shouldShowBack = showBack || backButton;
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
      className={`sticky top-0 z-50 px-6 py-4 ${variant === 'transparent' ? 'bg-transparent' : 'bg-card/80 backdrop-blur-xl border-b border-border shadow-sm'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          {shouldShowBack && (
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onBack || (() => window.history.back())}
              className="w-10 h-10 rounded-2xl bg-card shadow-md hover:shadow-lg flex items-center justify-center transition-all">
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </motion.button>
          )}
          {title && (
            <div className="flex-1">
              <h2 className="truncate font-bold text-foreground">{title}</h2>
              {subtitle && <p className="text-sm text-muted-foreground truncate">{subtitle}</p>}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {rightContent}
          {showMenu && (
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onMenu}
              className="w-10 h-10 rounded-2xl bg-card shadow-md hover:shadow-lg flex items-center justify-center transition-all">
              <MoreVertical className="w-5 h-5 text-foreground" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
});
