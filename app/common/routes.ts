const routes = {
  login: "/login",
  ecosystems: "/ecosystems",
  systems: (slug: string) => `/ecosystems/${slug}`,
  applications: (slug: string) => `/systems/${slug}`,
  applicationDetail: (appSlug: string) => `/applications/${appSlug}`
};

export default routes;
