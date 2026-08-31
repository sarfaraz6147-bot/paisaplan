import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.paisaplan.app",
  appName: "PaisaPlan",
  webDir: "public",
  server: {
    url: "https://paisaplan-peach.vercel.app/",
    cleartext: false,
  },
};

export default config;