import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function testCloudinary() {
  const { default: cloudinary } = await import("../lib/cloudinary");

  try {
    const result = await cloudinary.api.ping();

    console.log("Cloudinary connection successful!");
    console.log("Status:", result.status);
  } catch {
    console.error("Cloudinary connection failed. Check your environment variables.");
    process.exitCode = 1;
  }
}

testCloudinary();