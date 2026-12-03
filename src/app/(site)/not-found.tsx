import Link from "next/link";
export default function NotFound() {
  return (<section className="section-dark pt-[170px] pb-28"><div className="container-lg"><p className="tag">404</p><h1 className="h-xl mt-6">That page isn't on the schedule.</h1><p className="mt-5 text-white/75">The page you're looking for doesn't exist or has moved.</p><Link href="/" className="btn btn-accent mt-8">Back to home</Link></div></section>);
}
