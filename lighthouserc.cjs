module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm start",
      url: [
        "http://localhost:3000/",
        "http://localhost:3000/ip-pbx",
        "http://localhost:3000/contact",
      ],
      numberOfRuns: 3,
    },
    // Staging is intentionally noindex. Recheck SEO on the real production domain.
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["warn", { minScore: 0.9 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
      },
    },
    upload: { target: "filesystem", outputDir: "./lighthouse-results" },
  },
};
