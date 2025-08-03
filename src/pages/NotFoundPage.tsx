
import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="text-center py-20">
      <AlertTriangle className="mx-auto h-16 w-16 text-yellow-400 mb-4" />
      <h1 className="text-4xl font-bold text-white mb-2">404 - Page Not Found</h1>
      <p className="text-lg text-gray-400 mb-8">Sorry, the page you are looking for does not exist.</p>
      <Link 
        to="/" 
        className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
      >
        Go to Homepage
      </Link>
    </div>
  );
};

export default NotFoundPage;
