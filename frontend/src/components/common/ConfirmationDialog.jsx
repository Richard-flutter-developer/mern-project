import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

export const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger', // 'danger' | 'warning' | 'info'
  isLoading = false,
}) => {
  const icons = {
    danger: { icon: AlertTriangle, bg: 'bg-rose-50 text-rose-600 border-rose-200' },
    warning: { icon: AlertCircle, bg: 'bg-amber-50 text-amber-600 border-amber-200' },
    info: { icon: Info, bg: 'bg-blue-50 text-blue-600 border-blue-200' },
  };

  const { icon: Icon, bg } = icons[type] || icons.danger;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      <div className="flex flex-col items-center text-center p-2">
        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 ${bg}`}>
          <Icon className="w-6 h-6 stroke-[2.2]" />
        </div>

        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-sm">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-center gap-3 w-full">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            variant={type === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isLoading}
            className="flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
