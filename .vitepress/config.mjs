import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  appearance: 'dark',
  title: 'QRL 2.0',
  siteTitle: true,
  cleanUrls: true,
  // Local upstream clones (gitignored) used as reference material, not site content,
  // and the threshold-signing proof of concept (its third_party clone has its own docs)
  srcExclude: ['repo_reference/**', 'mpc-poc/**', 'notes.md'],
  titleTemplate: 'QRL 2.0 | :title',
  head: [
    [
      'script',
      { async: '', src: 'https://www.googletagmanager.com/gtag/js?id=G-YN2S7EESNM' }
    ],
    [
      'script',
      {},
      "window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());\ngtag('config', 'G-YN2S7EESNM');"
    ]
  ],
  description:
    "Public testing of the next evolution of post-quantum secure distributed ledger technology",
  themeConfig: {
    //logo: '/zond.png',
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: "Getting Started", link: "/release-candidate/get-started" },
      {
        text: "Install",
        items: [
          { text: "Linux", link: "/release-candidate/install/linux" },
          { text: "Mac", link: "/release-candidate/install/mac" },
          { text: "Windows", link: "/release-candidate/install/windows" },
          { text: "Private Network", link: "/release-candidate/install/private-network" },
        ]
      },
      {
        text: "Running",
        items: [
          { text: "Linux", link: "/release-candidate/running/linux" },
          { text: "Mac", link: "/release-candidate/running/mac" },
          { text: "Windows", link: "/release-candidate/running/windows" }
        ]
      },
      {
        text: "Staking",
        items: [
          { text: "Overview", link: "/release-candidate/staking/overview" },
          { text: "Validator Keys", link: "/release-candidate/staking/validator-keys" },
          { text: "Making the Deposit", link: "/release-candidate/staking/deposit" },
          { text: "Running a Validator", link: "/release-candidate/staking/running-validator" },
          { text: "Exits & Withdrawals", link: "/release-candidate/staking/exits-withdrawals" }
        ]
      },
      {
        text: "Usage",
        items: [
          { text: "Checking Status", link: "/release-candidate/usage/checking-status" },
          { text: "Web3 Wallet Extension", link: "/release-candidate/usage/web3-wallet" },
          { text: "Getting Test QRL", link: "/release-candidate/usage/getting-zond" },
          { text: "Gas and Fees", link: "/release-candidate/usage/gas-and-fees" },
          { text: "Smart Contract Example", link: "/release-candidate/usage/contract-example" },
          { text: "Korythos", link: "/release-candidate/usage/korythos" },
          { text: "dApp Example", link: "/release-candidate/usage/dapp-example" },
          { text: "Kurtosis", link: "/release-candidate/usage/kurtosis" }
        ]
      },
      {
        text: "API",
        items: [
          { text: "Beacon Node API", link: "/release-candidate/api/beacon" },
          { text: "gqrl API", link: "/release-candidate/api/gqrl" }
        ]
      },
      {
        text: "Integrations",
        items: [
          { text: "Exchanges & Custody", link: "/release-candidate/integrations/exchanges-custody" }
        ]
      },
      {
        text: "Reporting",
        items: [
          { text: "Bug/Error report", link: "/reporting/bug" },
          { text: "Success report", link: "/reporting/success" },
          { text: "Feature request", link: "/reporting/feature" },
        ],
      },

    ],

    sidebar: [
      {
        text: "QRL 2.0 RC1",
        items: [
          { text: "Getting Started", link: "/release-candidate/get-started"},
          {
            text: "Install",
            items: [
              { text: "Linux", link: "/release-candidate/install/linux" },
              { text: "Mac", link: "/release-candidate/install/mac" },
              { text: "Windows", link: "/release-candidate/install/windows" },
              { text: "Private Network", link: "/release-candidate/install/private-network" },
            ]
          },
          { text: "Running", items: [
            { text: "Linux", link: "/release-candidate/running/linux" },
            { text: "Mac", link: "/release-candidate/running/mac" },
            { text: "Windows", link: "/release-candidate/running/windows" }
          ]},
          {
            text: "Staking",
            items: [
              { text: "Overview", link: "/release-candidate/staking/overview" },
              { text: "Validator Keys", link: "/release-candidate/staking/validator-keys" },
              { text: "Making the Deposit", link: "/release-candidate/staking/deposit" },
              { text: "Running a Validator", link: "/release-candidate/staking/running-validator" },
              { text: "Exits & Withdrawals", link: "/release-candidate/staking/exits-withdrawals" }
            ]
          },
          {
            text: "Usage",
            items: [
              { text: "Checking Status", link: "/release-candidate/usage/checking-status" },
              { text: "Web3 Wallet Extension", link: "/release-candidate/usage/web3-wallet" },
              { text: "Getting Test QRL", link: "/release-candidate/usage/getting-zond" },
              { text: "Gas and Fees", link: "/release-candidate/usage/gas-and-fees" },
              { text: "Smart Contract Example", link: "/release-candidate/usage/contract-example" },
              { text: "Korythos", link: "/release-candidate/usage/korythos" },
              { text: "dApp Example", link: "/release-candidate/usage/dapp-example" },
              { text: "Kurtosis", link: "/release-candidate/usage/kurtosis" }
            ]
          },
          {
            text: "API",
            items: [
              { text: "Beacon Node API", link: "/release-candidate/api/beacon" },
              { text: "gqrl API", link: "/release-candidate/api/gqrl" }
            ]
          },
          {
            text: "Integrations",
            items: [
              { text: "Exchanges & Custody", link: "/release-candidate/integrations/exchanges-custody" }
            ]
          },
          {
            text: "Reporting",
            items: [
              { text: "Bug/Error report", link: "/reporting/bug" },
              { text: "Success report", link: "/reporting/success" },
              { text: "Feature request", link: "/reporting/feature" },
            ],
          },
        ],
      },
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2016-2026 The QRL'
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/theqrl" },
      { icon: "discord", link: "https://theqrl.org/discord" },
      { icon: "x", link: "https://x.com/QRLedger" },        
    ],
  },
});
