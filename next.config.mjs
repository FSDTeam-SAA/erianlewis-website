// Photos stored with the backend's STORAGE_DRIVER=local are served by the API host at /uploads/...
const backendUploads = () => {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_API_BASE_URL || '')
    return [{
      protocol: url.protocol.replace(':', ''),
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: '/uploads/**',
    }]
  } catch {
    return []
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // remotePatterns replaces the deprecated "domains" option.
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      ...backendUploads(),
    ],
  },
  // Landlord / agent sign-up and Stripe checkout were removed: old links go somewhere useful.
  async redirects() {
    return [
      { source: '/register/success', destination: '/sign-in', permanent: false },
      { source: '/register/cancelled', destination: '/sign-up', permanent: false },
      { source: '/subscription-success', destination: '/', permanent: false },
      { source: '/subscription-cancel', destination: '/', permanent: false },
      // The owner dashboard and listing form were removed (M8): landlords, agencies and
      // agents never sign in. Renters land on their account page instead.
      { source: '/dashboard', destination: '/account', permanent: false },
      { source: '/dashboard/:path*', destination: '/account', permanent: false },
      { source: '/list-property', destination: '/', permanent: false },
      { source: '/list-property/:path*', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
