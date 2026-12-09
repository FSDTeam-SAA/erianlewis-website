'use client'

import Link from 'next/link'
import Image from 'next/image'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-footer text-white pt-16 pb-8 px-6 relative">
      <div className={`max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 md:gap-8 mb-16`}>
        <div className="flex flex-col gap-4">
          <div className="flex items-center w-max">
            <Image
              src="/footer-logo.png"
              alt="Alora Logo"
              width={53}
              height={52}
              className="object-contain"
            />
          </div>
          <p className="text-gray-400 text-sm max-w-[200px] leading-relaxed">
            Luxury real estate at your fingertips with Alora
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="font-semibold text-lg">Explore</h4>
          <div className="flex flex-col gap-3">
            <Link
              href="/rentals"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Rentals
            </Link>
            <Link
              href="/buy"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Buy
            </Link>
            <Link
              href="/agencies"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Agencies
            </Link>
            <Link
              href="/agents"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Agents
            </Link>
          </div>
        </div>


        <div className="flex flex-col gap-4">
          <h4 className="font-semibold text-lg">Company</h4>
          <div className="flex flex-col gap-3">
            <Link
              href="/support/contact"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Contact
            </Link>
            <Link
              href="/support/privacy"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Privacy Policy
            </Link>
            <Link
              href="/support/terms"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
        © {currentYear} Alora. All rights reserved.
      </div>

    </footer>
  )
}
