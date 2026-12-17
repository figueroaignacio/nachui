/** The same panel the docs pages sit on. */
export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:bg-island min-w-0 lg:min-h-[calc(100svh-1.25rem)] lg:rounded-lg lg:px-10 lg:shadow-xs xl:px-14">
      {children}
    </div>
  );
}
