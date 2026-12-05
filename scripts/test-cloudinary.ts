
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function testCloudinary() {
  console.log("Checking Cloudinary configuration...");

  console.log({
    cloudNamePresent: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
    apiKeyPresent: Boolean(process.env.CLOUDINARY_API_KEY),
    apiSecretPresent: Boolean(process.env.CLOUDINARY_API_SECRET),
  });

  const { default: cloudinary } = await import("../lib/cloudinary");

  try {
    const result = await cloudinary.api.ping();

    console.log("Cloudinary connection successful!");
    console.log("Status:", result.status);
  } catch (error) {
    console.error("Cloudinary connection failed.");

    if (error instanceof Error) {
      console.error("Error:", error.message);
    } else {
      console.error("Error:", String(error));
    }
  }
}

testCloudinary();
