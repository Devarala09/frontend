import { FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';

/**
 * Reusable error/success/info display component
 */
export default function ErrorDisplay({ type = 'error', message, onDismiss }) {
  if (!message) return null;

  const icons = {
    error: <FiAlertCircle className="text-red-500" size={20} />,
    success: <FiCheckCircle className="text-green-500" size={20} />,
    info: <FiInfo className="text-blue-500" size={20} />,
  };

  const styles = {
    error: 'bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700 text-red-800 dark:text-red-100',
    success: 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700 text-green-800 dark:text-green-100',
    info: 'bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-100',
  };

  return (
    <div
      className={`flex items-start p-4 rounded-lg border ${styles[type]} animate-fade-in`}
      role="alert"
    >
      <div className="flex-shrink-0 mr-3 mt-0.5">{icons[type]}</div>
      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="ml-3 text-lg font-semibold opacity-70 hover:opacity-100 transition-opacity"
          aria-label="Dismiss message"
        >
          ×
        </button>
      )}
    </div>
  );
}
