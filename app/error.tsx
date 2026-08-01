'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-[#070A12] text-white">
      <div className="text-center space-y-4">
        <h2 className="text-xl font-bold">حدث خطأ ما</h2>
        <button
          onClick={() => reset()}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500 cursor-pointer"
        >
          إعادة المحاولة
        </button>
      </div>
    </div>
  );
}
