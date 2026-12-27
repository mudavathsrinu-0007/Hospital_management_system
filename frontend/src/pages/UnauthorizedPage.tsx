import { Link } from 'react-router-dom';

const UnauthorizedPage = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-6xl font-bold text-red-600">403</h1>

      <h2 className="mt-4 text-2xl font-semibold">
        Access Denied
      </h2>

      <p className="mt-2 text-gray-500">
        You don&apos;t have permission to access this page.
      </p>

      <Link to="/" className="mt-6 text-blue-600">
        Back to Home
      </Link>
    </main>
  );
};

export default UnauthorizedPage;
