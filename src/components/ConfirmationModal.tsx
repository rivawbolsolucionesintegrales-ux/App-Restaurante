import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDangerous?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  isDangerous = false,
}: ConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-6 shadow-xl z-10 border border-gray-100 max-h-[90vh] overflow-y-auto pb-8 sm:pb-6"
          >
            {/* Indicator for mobile swipe/drag aesthetic */}
            <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-5 sm:hidden" />

            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full ${isDangerous ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 tracking-tight">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row-reverse gap-3">
              <button
                type="button"
                id="btn-modal-confirm"
                onClick={onConfirm}
                className={`w-full py-3.5 px-4 rounded-xl font-medium text-base transition-colors flex items-center justify-center shadow-sm cursor-pointer ${
                  isDangerous
                    ? 'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800'
                    : 'bg-amber-600 text-white hover:bg-amber-700 active:bg-amber-800'
                }`}
              >
                {confirmText}
              </button>
              <button
                type="button"
                id="btn-modal-cancel"
                onClick={onCancel}
                className="w-full py-3.5 px-4 bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300 rounded-xl font-medium text-base transition-colors flex items-center justify-center cursor-pointer"
              >
                {cancelText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
