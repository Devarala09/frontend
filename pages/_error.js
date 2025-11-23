import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FiArrowLeft, FiAlertTriangle, FiInfo, FiAlertCircle } from 'react-icons/fi';

function Error({ statusCode }) {
  const router = useRouter();
  const [countdown, setCountdown] = useState(10);
  
  useEffect(() => {
    // Redirect to home after 10 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [router]);

  const errorMessages = {
    400: {
      title: 'Bad Request',
      message: 'The server cannot process the request due to a client error.',
      icon: <FiAlertCircle className="text-yellow-500" size={40} />,
    },
    401: {
      title: 'Unauthorized',
      message: 'You need to be logged in to access this page.',
      icon: <FiAlertCircle className="text-yellow-500" size={40} />,
    },
    403: {
      title: 'Forbidden',
      message: 'You do not have permission to access this resource.',
      icon: <FiAlertTriangle className="text-red-500" size={40} />,
    },
    404: {
      title: 'Page Not Found',
      message: 'The page you are looking for does not exist.',
      icon: <FiInfo className="text-blue-500" size={40} />,
    },
    409: {
      title: 'Conflict',
      message: 'The requested resource already exists or is in conflict with the current state.',
      icon: <FiAlertTriangle className="text-yellow-500" size={40} />,
    },
    500: {
      title: 'Internal Server Error',
      message: 'Something went wrong on our end. Please try again later.',
      icon: <FiAlertCircle className="text-red-500" size={40} />,
    },
    503: {
      title: 'Service Unavailable',
      message: 'The server is currently unable to handle the request. Please try again later.',
      icon: <FiAlertCircle className="text-yellow-500" size={40} />,
    },
  };

  const error = errorMessages[statusCode] || {
    title: 'An Error Occurred',
    message: 'Something went wrong. Please try again later.',
    icon: <FiAlertCircle className="text-red-500" size={40} />,
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-bg to-card">
      <Head>
        <title>
          {statusCode ? `${statusCode} - ${error.title}` : 'Error - TinyLink'}
        </title>
        <meta name="description" content={error.message} />
      </Head>

      <div className="text-center max-w-md w-full">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-opacity-20 dark:bg-opacity-10 mb-6">
          {error.icon}
        </div>
        
        {statusCode && (
          <p className="text-sm font-semibold text-accent uppercase tracking-wider mb-2">
            Error {statusCode}
          </p>
        )}
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          {error.title}
        </h1>
        
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          {error.message}
        </p>
        
        <div className="flex flex-col space-y-4">
          <Link href="/" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-accent hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent transition-colors">
            <FiArrowLeft className="mr-2" />
            Back to Home
          </Link>
          
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Redirecting in {countdown} seconds...
          </p>
          
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Need help?{' '}
              <a 
                href="mailto:support@tinylink.app" 
                className="text-accent hover:text-accent-hover font-medium"
              >
                Contact our support team
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;
