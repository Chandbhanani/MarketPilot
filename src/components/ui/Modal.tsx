'use client';

import { useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'full';
  children: React.ReactNode;
}

const sizeStyles = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  full: 'max-w-6xl',
};

export default function Modal({ isOpen, onClose, title, size = 'md', children }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ isolation: 'isolate' }}
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[6px] animate-fade-in" 
        style={{ zIndex: -1 }}
      />

      {/* Dialog */}
      <div
        className={clsx(
          'relative w-full bg-white rounded-2xl shadow-2xl',
          'animate-scale-in-smooth overflow-hidden border border-gray-100',
          sizeStyles[size]
        )}
        style={{ display: 'flex', flexDirection: 'column' }}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-5 bg-gray-50/50 border-b border-gray-100">
            <div>
              <h3 className="text-xl font-extrabold tracking-tight text-gray-900">{title}</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">Please fill in all the required details below</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-white hover:shadow-sm transition-all cursor-pointer border border-transparent hover:border-gray-100"
            >
              <X size={20} />
            </button>
          </div>
        )}
        <div className="px-8 py-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}
