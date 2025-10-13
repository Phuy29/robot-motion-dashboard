module.exports = {
  basePath: "/robot-motion",
  images: {
    domains: ["cdn.phx.asia"],
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/missions",
        permanent: true,
      },
    ];
  },
};
