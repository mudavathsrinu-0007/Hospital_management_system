interface LoaderProps {
  message?: string;
  fullScreen?: boolean;
}

const Loader = ({
  message = 'Loading...',
  fullScreen = false,
}: LoaderProps) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-screen' : 'py-10'
      }`}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
      <p className="text-sm text-gray-600">{message}</p>
    </div>
  );
};

export default Loader;
