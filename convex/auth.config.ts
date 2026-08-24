export default {
  providers: [
    {
      // CONVEX_SITE_URL is set automatically on your Convex deployment.
      domain: process.env.CONVEX_SITE_URL,
      applicationID: "convex",
    },
  ],
};
