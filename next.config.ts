import type { NextConfig } from "next";

const config: NextConfig = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  serverExternalPackages: ["@node-rs/argon2", "pg", "@prisma/adapter-pg", "pdfkit"],
  outputFileTracingIncludes: {
    "/**": ["./curriculum/**/*", "./assets/fonts/**/*"],
    // Khai báo riêng cho route xuất PDF để chắc chắn phông chữ tiếng Việt được đóng gói lên Vercel.
    "/api/profile/export": ["./assets/fonts/**/*", "./curriculum/**/*", "./node_modules/pdfkit/js/**/*"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
export default config;
