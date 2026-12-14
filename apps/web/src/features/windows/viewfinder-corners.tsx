export function ViewfinderCorners() {
  return (
    <div className="pointer-events-none absolute -inset-px" aria-hidden="true">
      <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-primary" />
      <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-primary" />
      <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-primary" />
      <span className="absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-primary" />
    </div>
  )
}
