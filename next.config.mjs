/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, poweredByHeader: false, async redirects() { return [{ source: "/demo", destination: "/signup", permanent: false }]; } };
export default nextConfig;
