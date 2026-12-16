/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: [
    'mongoose',
    'bcryptjs',
    'jsonwebtoken',
    'nodemailer',
  ],

  transpilePackages: [
    'ckeditor5',
    '@ckeditor/ckeditor5-react',
  ],

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  compress: true,

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },

  async redirects() {
    const phpPages = [
      'about',
      'contact',
      'faq',
      'features',
      'gallery',
      'research',
      'career',
      'complaint',
      'blogs',
      'support-center',
      'support-center-detail',
      'search',
      'cart',
      'checkout',
      'login',
      'register',
      'forgot-password',
      'reset-password',
      'redeem-products',
      'redeem-checkout',
      'success',
      'thank-you',
      'generate-invoice',
    ];

    return [
      { source: '/index.php', destination: '/', permanent: true },
      ...phpPages.map((page) => ({
        source: `/${page}.php`,
        destination: `/${page}`,
        permanent: true,
      })),
      { source: '/visualize/index.php', destination: '/visualize', permanent: true },
    ];
  },
};

export default nextConfig;
