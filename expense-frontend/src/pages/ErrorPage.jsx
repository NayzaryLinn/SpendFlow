const ERROR_DETAILS = {
  400: {
    title: 'Bad Request',
    message: 'The request could not be processed due to invalid data. Please check your input and try again.',
  },
  402: {
    title: 'Payment Required',
    message: 'Payment is required to access this feature or complete this action.',
  },
  403: {
    title: 'Access Forbidden',
    message: 'You do not have permission to view this page or perform this action.',
  },
  404: {
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist or may have been moved.',
  },
  500: {
    title: 'Internal Server Error',
    message: 'Something went wrong on our server. Please try again later.',
  },
};

export default function ErrorPage({ code = 404, onGoHome }) {
  const numericCode = Number(code) || 404;
  const error = ERROR_DETAILS[numericCode] || {
    title: 'Unexpected Error',
    message: 'An unexpected error occurred. Please try again.',
  };

  const handleHome = () => {
    if (typeof onGoHome === 'function') {
      onGoHome();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4">
      <div className="max-w-md w-full bg-white/85 backdrop-blur-xl rounded-3xl border border-white shadow-xl p-8 sm:p-10 text-center space-y-5">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-indigo-50 text-indigo-600 font-extrabold text-3xl shadow-inner mx-auto">
          {numericCode}
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-800">{error.title}</h1>
          <p className="text-sm text-slate-500 leading-relaxed">{error.message}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            Go Back
          </button>
          <button
            type="button"
            onClick={handleHome}
            className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}