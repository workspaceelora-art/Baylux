export default function Loading() {
  return (
    <div className="container-luxe py-20">
      <div className="skeleton mx-auto mb-12 h-10 w-64" />
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5]" />)}
      </div>
    </div>
  );
}
