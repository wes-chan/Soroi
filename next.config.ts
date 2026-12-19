import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  allowedDevOrigins: process.env.DEV_IP ? [process.env.DEV_IP] : [], 
}

export default nextConfig
