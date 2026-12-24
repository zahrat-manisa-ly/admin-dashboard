import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  output: "standalone",
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/dashboard/default",
        permanent: false,
      },
      // Rewards moved into a settings tab.
      {
        source: "/dashboard/rewards",
        destination: "/dashboard/settings?tab=rewards",
        permanent: false,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
