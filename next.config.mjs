const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }

    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'swiperjs.com',
      },
      {
        protocol: 'https',
        hostname: 'techpratham-image-storage.s3.ap-south-1.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'maps.gstatic.com',
        pathname: '/**',
      },
    ],
    // F17: drop the oversized 2048px/3840px variants; serve modern formats.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    formats: ['image/avif', 'image/webp'],
  },

  async redirects() {
    return [
      {
        // F03: the bare /blogs path 404s; the real blog listing lives at /blog.
        source: '/blogs',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/courses/sap-online-training-in-hyderabad', // replace with your dead URL path
        destination: '/courses/sap-training-in-hyderabad',        // home page
        permanent: true,         // 301 redirect
      },
       {
        source: '/courses/agentic-rag-knowledge-engineering', // replace with your dead URL path
        destination: '/courses/retrieval-augmented-generation',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/advanced-multi-agent-orchestration', // replace with your dead URL path
        destination: '/courses/multi-agent-systems',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/enterprise-agentic-workflows-with-pydanticai-langgraph', // replace with your dead URL path
        destination: '/courses/enterprise-ai-agents',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/agentic-rag-knowledge-engineering', // replace with your dead URL path
        destination: '/courses/ai-agent-memory-rag',        // home page
        permanent: true,         // 301 redirect
      },
       {
        source: '/courses/software-testing-course-in-pune-with-placement-assistance', // replace with your dead URL path
        destination: '/courses/software-testing-training-in-pune',        // home page
        permanent: true,         // 301 redirect
      },
       {
        source: '/courses/enrollment/servicenow-online-training-in-hyderabad', // replace with your dead URL path
        destination: '/courses/enrollment/servicenow-training-in-hyderabad',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-time-tracking',
        destination: '/courses/workday-time-tracking-and-absence-management-training',
        permanent: true,
      },
      {
        source: '/blog/workday/workday-training-in-india', // replace with your dead URL path
        destination: '/blog/workday/workday-training',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-studio',
        destination: '/courses/workday-studio-training',
        permanent: true,
      },
      {
        source: '/courses/workday-leave-and-absence-management',
        destination: '/courses/workday-time-tracking-and-absence-management-training',
        permanent: true,
      },
      {
        source: '/courses/introduction-to-human-resources-service-delivery-hrsd',
        destination: '/courses/servicenow-hrsd-training',
        permanent: true,
      },
      {
        source: '/courses/servicenow-it-service-management-itsm-training',
        destination: '/courses/servicenow-itsm-training',
        permanent: true,
      },
      {
        source: '/courses/servicenow-developer-certification', // replace with your dead URL path
        destination: '/courses/servicenow-developer-certification-training',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/google-cloud-professional-cloud-devops-engineer', // replace with your dead URL path
        destination: '/courses/google-cloud-professional-and-devops-engineer',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/best-sap-online-training-in-noida',
        destination: '/courses/sap-training-in-noida',
        permanent: true,
      },
      {
        source: '/courses/sap-online-training-in-delhi',
        destination: '/courses/sap-training-in-delhi',
        permanent: true,
      },
      {
        source: '/courses/sap-online-training-in-mumbai',
        destination: '/courses/sap-training-in-mumbai',
        permanent: true,
      },
      {
        source: '/courses/best-sap-training-certification-courses-online', // replace with your dead URL path
        destination: '/courses/sap-training-in-india',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-payroll', // replace with your dead URL path
        destination: '/courses/workday-payroll-training',        // home page
        permanent: true,         // 301 redirect
      },
      
    {
        source: '/courses/microsoft-dynamics-365-finance-and-operations-apps-solution-architect-expert', // replace with your dead URL path
        destination: '/courses/ms-dynamics-365-fo-solution-architect-expert',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/big-data-online-testing-training', // replace with your dead URL path
        destination: '/courses/big-data-testing-training',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/microsoft-dynamics-365-business-central-training', // replace with your dead URL path
        destination: '/courses/ms-dynamics-365-business-central-developer-training',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/microsoft-dynamics-365-commerce-functional-consultant-associate-mb-340', // replace with your dead URL path
        destination: '/courses/ms-dynamics-365-commerce-functional-consultant',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/contents/workday-hcm/Welcome-To-Techpratham', // replace with your dead URL path
        destination: '/e-book/workday',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/blogs/how-to-master-workday-integration-how-it-works-the-best-modules-and-tools-for-smooth', // replace with your dead URL path
        destination: '/blogs/how-to-master-workday-integration-how-it-works',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/microsoft-dynamics-365-training', // replace with your dead URL path
        destination: '/courses/microsoft-dynamics-365-training-in-india',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/enrollment/microsoft-dynamics-365-training-in-noida', // replace with your dead URL path
        destination: '/courses/microsoft-dynamics-training-in-noida',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/servicenow-online-training-in-hyderabad', // replace with your dead URL path
        destination: '/courses/servicenow-training-in-hyderabad',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training', // replace with your dead URL path
        destination: '/courses/workday-finance-training-certification-online',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/software-testing-training', // replace with your dead URL path
        destination: '/courses/software-testing-training-in-india',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/microsoft-power-platform-certification-training', // replace with your dead URL path
        destination: '/courses/az-900-microsoft-azure-fundamentals-training',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-bangalore', // replace with your dead URL path
        destination: '/courses/workday-finance-training-certification-online',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-certification', // replace with your dead URL path
        destination: '/courses/workday-finance-training-certification-online',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/enrollment/workday-finance', // replace with your dead URL path
        destination: '/courses/workday-finance-training-certification-online',        // home page
        permanent: true,         // 301 redirect
      }, {
        source: '/courses/enrollment/workday-finance-training', // replace with your dead URL path
        destination: '/courses/workday-finance-training-certification-online',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/blogs/how-to-become-a-workday-consultant-in-india-skills-salary-&-career-scope', // replace with your dead URL path
        destination: '/blogs/how-to-become-a-workday-consultant-in-india-skills-salary-and-career-scope',        // home page
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-hyderabad',
        destination: '/courses/workday-training-in-hyderabad',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-noida',
        destination: '/courses/workday-training-in-noida',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-pune',
        destination: '/courses/workday-finance-training-in-pune',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-mumbai',
        destination: '/courses/best-workday-training-in-mumbai',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-kolkata',
        destination: '/courses/workday-training-in-kolkata',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance-training-in-chandigarh',
        destination: '/courses/workday-training-in-chandigarh',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/workday-finance',
        destination: '/courses/workday-training-in-chandigarh',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/servicenow-training-in-india-admin-developer',
        destination: '/courses/servicenow-training-in-india',
        permanent: true,         // 301 redirect
      },
      {
        source: '/blogs/how-it-works-the-best-modules-and-tools-for-smooth-connectivity',
        destination: '/blogs/how-to-master-workday-integration-how-it-works-the-best-modules-and-tools-for-smooth',
        permanent: true,         // 301 redirect
      },
      {
        source: '/courses/tosca-certification-training',
        destination: '/courses/tosca-certification-training-in-india',
        permanent: true,
      },
      {
        source: '/courses/manual-testing-training',
        destination: '/courses/manual-testing-training-in-india',
        permanent: true,
      },
      {
        source: '/courses/automation-software-testing',
        destination: '/courses/automation-software-testing-in-india',
        permanent: true,
      },
      {
        source: '/courses/software-testing-using-selenium-training',
        destination: '/courses/selenium-testing-training-in-india',
        permanent: true,
      },

    ];
  },

  // Long-lived caching for immutable-ish static assets served from /public
  // (images, the hero video, fonts, logos, etc.). These paths are not content
  // hashed, so if you REPLACE one of these files you must either rename it or
  // purge the CDN/browser cache — otherwise already-visited browsers keep the
  // old copy for up to a year. PageSpeed's "Use efficient cache lifetimes"
  // audit wants exactly this. NOTE: a CDN in front (Cloudflare) can override
  // these with its own "Browser Cache TTL" — set that to "Respect Existing
  // Headers" for these values to actually reach the browser.
  async headers() {
    // Baseline security headers applied to every response. These address the
    // scanner findings: HSTS not enabled, CSP not implemented, Permissions-Policy
    // missing, and clickjacking exposure.
    const securityHeaders = [
      // Force HTTPS for two years. includeSubDomains covers every *.techpratham
      // host — REMOVE it if any subdomain is still served over plain HTTP, or
      // browsers will refuse to load it. `preload` is intentionally omitted:
      // submitting to the preload list is effectively irreversible, so opt in
      // separately once you are certain every subdomain is HTTPS-only.
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains',
      },
      // Stop MIME sniffing.
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      // Legacy clickjacking protection (superseded by frame-ancestors below for
      // modern browsers, kept for older ones).
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      // Don't leak full URLs (which can contain sensitive query data) to other
      // origins via the Referer header.
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      // Deny powerful browser features the site does not use.
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=()',
      },
      // Minimal, non-breaking CSP: nobody but this origin may frame the site,
      // and any stray http:// subresource is auto-upgraded to https. A full
      // script/style policy is deliberately NOT set here — it needs to be built
      // and tested against Next.js inline scripts, Google sign-in, YouTube and
      // Sanity before it can be enforced without breaking the site.
      {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'self'; upgrade-insecure-requests",
      },
    ];

    return [
      {
        source: '/:all*(jpg|jpeg|png|gif|webp|avif|svg|ico|mp4|webm|woff|woff2|ttf|otf)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Security headers on every route.
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      // Never cache authentication pages — they are user-specific and sensitive
      // (addresses the "Sensitive pages could be cached" finding).
      {
        source: '/auth/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0, must-revalidate' },
        ],
      },
    ];
  },
};

const defaultLocale = 'en';

export { nextConfig as default, defaultLocale };