import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';

export const ActionMenu = ({
  items = [],
  buttonClassName = '',
  menuClassName = '',
  align = 'right',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, right: 0, dropUp: false });
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldDropUp = spaceBelow < 180 && rect.top > 180;

    setCoords({
      top: shouldDropUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      right: window.innerWidth - rect.right,
      dropUp: shouldDropUp,
    });
  };

  const toggleMenu = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setIsOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="More actions"
        className={`p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors border border-transparent hover:border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 active:scale-95 ${
          isOpen ? 'bg-neutral-100 text-neutral-900 border-neutral-200 shadow-xs' : ''
        } ${buttonClassName}`}
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-orientation="vertical"
            style={{
              position: 'fixed',
              top: coords.dropUp ? undefined : `${coords.top}px`,
              bottom: coords.dropUp ? `${window.innerHeight - coords.top}px` : undefined,
              ...(align === 'right'
                ? { right: `${Math.max(12, coords.right)}px` }
                : { left: `${Math.max(12, coords.left)}px` }),
            }}
            className={`z-50 w-44 rounded-xl bg-white shadow-2xl border border-neutral-200/80 py-1.5 text-xs text-neutral-700 animate-in fade-in zoom-in-95 duration-100 ${menuClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-0.5">
              {items.map((item, index) => {
                if (item.hidden) return null;

                if (item.divider) {
                  return (
                    <div key={`div-${index}`} className="my-1 border-t border-neutral-100" />
                  );
                }

                const Icon = item.icon;
                const isDanger = item.variant === 'danger';

                return (
                  <button
                    key={index}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOpen(false);
                      if (item.onClick) item.onClick();
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center gap-2.5 font-medium transition-colors ${
                      item.disabled
                        ? 'opacity-40 cursor-not-allowed text-neutral-400'
                        : isDanger
                        ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-700'
                        : 'text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900'
                    } ${item.className || ''}`}
                  >
                    {Icon && (
                      <Icon
                        className={`w-4 h-4 flex-shrink-0 ${
                          isDanger ? 'text-rose-500' : 'text-neutral-400'
                        }`}
                      />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ActionMenu;
