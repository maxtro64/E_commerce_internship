export default function AdminLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[40rem] space-y-4">
      <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
      <p className="text-neutral-500 font-medium animate-pulse">Initializing Administrative Interface...</p>
    </div>
  )
}
