import type { MetadataRoute } from "next";

const LAUNCH_DATE = new Date("2027-01-15T00:00:00+01:00");

export default function robots(): MetadataRoute.Robots {
  const launched = Date.now() >= LAUNCH_DATE.getTime();
  return {
    rules: {
      userAgent: "*",
      [launched ? "allow" : "disallow"]: "/",
    },
  };
}
