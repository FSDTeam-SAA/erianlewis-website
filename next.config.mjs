/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['res.cloudinary.com'],
  },
  // Landlord / agent sign-up and Stripe checkout were removed: old links go somewhere useful.
  async redirects() {
    return [
      { source: '/register/success', destination: '/sign-in', permanent: false },
      { source: '/register/cancelled', destination: '/sign-up', permanent: false },
      { source: '/subscription-success', destination: '/', permanent: false },
      { source: '/subscription-cancel', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
