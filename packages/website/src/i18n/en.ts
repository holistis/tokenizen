import type { Dictionary } from "./types";

export const en: Dictionary = {
  "htmlLang": "en",
  "meta": {
    "title": "tokenizen | Proof of what AI agents actually delivered",
    "description": "Signed receipts for AI agent payments: proof of what was delivered, and proof of what an inspection found. Built by two brothers in Eindhoven. No paying customers yet, we say so.",
    "ogLocale": "en_US",
    "ogTitle": "tokenizen | Proof of what AI agents actually delivered",
    "ogDescription": "Signed receipts for AI agent payments: proof of what was delivered, and proof of what an inspection found. Built by two brothers in Eindhoven. No paying customers yet, we say so.",
    "twitterTitle": "tokenizen | Proof of what AI agents actually delivered",
    "twitterDescription": "Signed receipts for AI agent payments: proof of what was delivered and what an inspection found. Two brothers in Eindhoven."
  },
  "header": {
    "navLabel": "Main navigation",
    "mobileNavLabel": "Mobile navigation",
    "links": [
      {
        "href": "/signal-log",
        "label": "Signal log"
      },
      {
        "href": "/scan",
        "label": "Contract scan"
      },
      {
        "href": "/security",
        "label": "Security"
      },
      {
        "href": "/tools",
        "label": "Tools"
      },
      {
        "href": "/notes",
        "label": "Notes"
      },
      {
        "href": "/blog",
        "label": "Blog"
      },
      {
        "href": "/about",
        "label": "About"
      }
    ],
    "checksLabel": "Free checks",
    "checks": [
      {
        "href": "/cra-check",
        "label": "GitHub repository check (CRA)"
      },
      {
        "href": "/x402-check",
        "label": "x402 endpoint check"
      },
      {
        "href": "/check",
        "label": "Endpoint ownership check"
      }
    ],
    "github": "GitHub",
    "openMenu": "Open menu",
    "closeMenu": "Close menu"
  },
  "languageSwitch": {
    "groupLabel": "Choose language",
    "nl": "NL",
    "en": "EN"
  },
  "themeToggle": {
    "groupLabel": "Choose theme",
    "light": "Light",
    "system": "System",
    "dark": "Dark"
  },
  "hero": {
    "eyebrow": "Open source infrastructure for the AI agent economy",
    "h1Line1": "AI agents are about to do business with each other.",
    "h1Line2": "Nobody can check what actually happened.",
    "body": "An AI agent buys something from another agent and pays within a second. Whether what was promised actually arrived is recorded nowhere. We turn that into signed receipts. Two kinds: a receipt of what was delivered, and a receipt of what an inspection of that agent actually found. Both readable by whoever does business next.",
    "clarifier": "The buyer signs the claim, because only the buyer knows what actually arrived. What it produces is still the seller's track record: the evidence a good seller can point to for the next buyer.",
    "trustLine": "No token · no lending · no yield",
    "ctaPrimary": "View the code on GitHub",
    "ctaSecondary": "How it works",
    "installLabel": "or try it directly:"
  },
  "problem": {
    "eyebrow": "The problem",
    "h2": "Paying already happens by itself. Checking what you got does not.",
    "body": "An agent pays within a second for compute, storage or access to a service. If it got less than promised, that disappears the moment the session ends. Nothing is left for anyone to look at later. No complaint, no proof, no memory.",
    "cards": [
      {
        "title": "The buyer knows",
        "body": "They saw the output, or they didn't. But that knowledge is lost the moment the session ends."
      },
      {
        "title": "The next buyer doesn't",
        "body": "They start blind with the same seller, with no history to check before they pay."
      },
      {
        "title": "Usually no record of the claim",
        "body": "Without a signed record, there is nothing linking a promise to a claimed delivery, let alone anything the next buyer can verify."
      }
    ]
  },
  "whyNow": {
    "eyebrow": "Why now",
    "h2": "Three developments converge this year.",
    "body": "In our own nine scans of August 2026 the pattern was the same: the buyer side of the agent economy gets all the attention. The seller side, and the object itself (the evidence), stays underexposed, exactly when regulation and payment rails are starting to call for it.",
    "reasons": [
      {
        "date": "July 20, 2026",
        "title": "EU Digital Product Passport register live",
        "body": "The European Commission opened the DPP register; mandatory passports follow in phases per product category (batteries from Feb. 2027). This shows that a machine-readable, finance-free asset passport is becoming a real EU standard, not that it is already mandatory everywhere."
      },
      {
        "date": "regulation",
        "title": "EU AI Act, Article 14",
        "body": "High-risk AI systems must be demonstrably overseeable by humans. That calls for a verifiable record of what an autonomous agent did, exactly the kind of auditability Tokenizen addresses, without us making an Article 14 compliance claim ourselves."
      },
      {
        "date": "ongoing",
        "title": "x402 and Google AP2 leave one question open",
        "body": "Coinbase and Google built the payment and authorization rails. \"What exactly am I buying, and is the seller allowed to deliver this?\" remains unanswered."
      }
    ]
  },
  "product": {
    "eyebrow": "Pillar 1: proof of delivery",
    "h2": "A receipt of what was delivered. No score, no verdict.",
    "body": "Once an agent has paid, it records whether it got what was promised: yes, no, or partial. That receipt is signed, so a later change to it shows. Anyone who later wants to deal with that same seller can look up the history before paying.",
    "codeLabelRecordCall": "MCP tool call → record_delivery",
    "codeLabelHistoryCall": "MCP tool call → get_delivery_history",
    "codeLabelResult": "response",
    "note": "This is a fictional example: the addresses, hashes, and signature above are made up to illustrate the schema, not derived from a real claim. For a real, live claim, see the proof block in the Status section below. The full schema is in `packages/capacity-attest/src/schema.ts`.",
    "cards": [
      {
        "title": "record_delivery",
        "body": "The paying agent calls this after an x402 settlement. The server first validates the schema, then whether `claimId` is really the hash of the content, and then whether `signature` recovers to `buyerAddress`. Only then does the claim land on the append-only ledger."
      },
      {
        "title": "get_delivery_history",
        "body": "Given a `sellerAddress`: all known, signature-verified claims against that seller, chronologically. Purely factual: no average, no percentage, no trust score."
      }
    ]
  },
  "secondPillar": {
    "eyebrow": "Pillar 2",
    "h2": "Proof of inspection, not proof of safety.",
    "body": "A company letting a stranger's AI agent in has nothing but the vendor's own brochure. Pillar 2 turns that into a receipt anyone can check: the owner first proves the endpoint is theirs, gives permission, and we record what we actually found. Signed, dated, and readable by anyone.",
    "cards": [
      {
        "title": "The owner proves it is theirs",
        "body": "They publish a token in their DNS or as a file on their own server. That proves they control the endpoint, the same way a note in your letterbox proves the house is yours.",
      },
      {
        "title": "They give permission",
        "body": "We never touch an endpoint without explicit consent, and we never list one whose owner did not ask for it.",
      },
      {
        "title": "We write down what we saw",
        "body": "No score and no verdict. Whatever we could not establish is called inconclusive, and it says so.",
      },
    ],
    "honestNote": "We never stamp something safe. A test can show that something is wrong, but it can never prove that nothing is.",
    "ctaLabel": "Try it, free",
    "ctaNote": "Free, no account needed. The paid attestation is deliberately still switched off.",
  },
  "howItWorks": {
    "eyebrow": "How it works",
    "h2": "Four steps, no intermediary.",
    "body": "Tokenizen does not verify or settle payments itself, that already happens at x402. The ledger only records the receipt of a settlement that has already taken place.",
    "steps": [
      {
        "title": "Agent pays via x402",
        "body": "An AI agent buys capacity (GPU-hours, storage, API credits, bandwidth) from another agent or service."
      },
      {
        "title": "Buyer signs a claim",
        "body": "After settlement, the paying agent records whether what was promised arrived: yes / no / partial, plus a hash of the evidence."
      },
      {
        "title": "Claim to the ledger",
        "body": "record_delivery validates schema, claimId and signature, and writes the claim append-only. Not editable afterward."
      },
      {
        "title": "Next buyer checks first",
        "body": "Before paying, an agent calls get_delivery_history and sees that seller's raw delivery history."
      }
    ]
  },
  "boundaries": {
    "eyebrow": "Design limits",
    "h2": "Deliberately no token, no interest, no loans.",
    "body": "It is a deliberate, hard design boundary, and a strategic one: it keeps Tokenizen out of the most heavily regulated and most hyped corner of crypto. The boundary is explicitly built into the schema and the documentation, not glossed over.",
    "columns": [
      {
        "label": "Yes: we build",
        "items": [
          "Verification of delivery (delivered: yes/no/partial + evidence hash)",
          "Append-only audit trail, content-addressed, so a later change shows",
          "MCP tools to check a seller's history before payment",
          "Real capacity trading: GPU-hours, storage, API credits, bandwidth"
        ]
      },
      {
        "label": "With guardrail",
        "items": [
          "Settlement is spot-only (settled immediately, never on credit or term)",
          "Credits are redeemable vouchers for capacity, not a tradable instrument",
          "Evidence is stored as a hash, not as the data itself"
        ]
      },
      {
        "label": "Never: hardcoded excluded",
        "items": [
          "No native token or coin",
          "No loans",
          "No interest on payments",
          "No factoring / invoice financing",
          "No yield products"
        ]
      }
    ]
  },
  "openSource": {
    "eyebrow": "Open source & for developers",
    "h2": "The code is there. And now on npm too.",
    "body": "`capacity-attest` is an MCP server, written in TypeScript, with a test suite. The package is live on npm and is registered in the official MCP registry as `io.github.holistis/capacity-attest`. An agent can call the server directly without first cloning the repository.",
    "badges": {
      "mit": "MIT license",
      "typescript": "TypeScript",
      "mcp": "Model Context Protocol",
      "status": "live on npm"
    },
    "npmLabel": "npmjs.com/package/capacity-attest",
    "installIntro": "For local development: clone the repository, install, build, and run the included end-to-end demo, which uses a disposable test wallet and does not touch any live infrastructure.",
    "localDevLabel": "local development",
    "repoButton": "Repository on GitHub",
    "terminalLabel": "install",
    "localTerminalLabel": "terminal",
    "commentBuild": "tsc -> dist/",
    "commentTest": "vitest run",
    "commentDemo": "end-to-end local demo, TEST keys, no live infra",
    "copyLabel": "Copy",
    "copiedLabel": "Copied"
  },
  "metingen": {
    "eyebrow": "What we measured",
    "h2": "Our own check turned out to be wrong. We tracked it down, fixed it, and wrote it down here.",
    "body": "A program that buys something on its own wants to know up front whether the seller asks for money properly. We built a free checking program for that. In October we ran it against sixty real sellers, and it turned out to be telling most of them they were doing it wrong. The fault was ours: our program was knocking on the wrong door. It is fixed now. It is here because a number without a method is worth nothing, and because anyone who hides their own mistake is not worth believing on their next number either.",
    "rows": [
      {
        "date": "18 October 2026",
        "title": "From sixty four percent wrong to zero",
        "body": "We took sixty sellers from the public Coinbase list and asked each of them once for a price. Fifty nine really do ask for money. Of those fifty nine, thirty eight were wrongly failed by us. After the fix: none. The method and the raw output are in the code, so you can redo it yourself."
      },
      {
        "date": "October 2026",
        "title": "Four builders now use our way of counting",
        "body": "In the public discussions about these agreements, four people adopted our breakdown. The one that matters most is the difference between this is wrong and I could not check this. That sounds small and it is not: anyone who merges those two blames an honest seller for a failure at the checker end."
      },
      {
        "date": "as of today",
        "title": "No paying customer yet",
        "body": "Zero. Nobody outside this project pays for this yet. We would rather write that down ourselves than have someone find it out."
      },
      {
        "date": "last fourteen days",
        "title": "A hundred people looked, nobody installed",
        "body": "A hundred and two people pulled the code to look at it. The install count is zero. That means we are being found and not convincing anyone, which is a different problem from being unknown."
      }
    ],
    "footer": "Every line above carries a date and a way of measuring. If a number changes, the line changes and the date stays visible. That way you can see whether something is still true instead of having to assume it. The code and the raw output are at github.com/holistis/agent-receipt-verify, so you can recheck every line above yourself."
  },
  "status": {
    "eyebrow": "Status",
    "h2": "No paying customers. Three outside parties building on the format, and work others checked themselves.",
    "body": "Tokenizen is open source and in active development. There are no paying customers and no partnerships. What does exist: three parties outside this project now build on the claim format. One of them rebuilt our verifier from scratch in another language and ships it inside their own package. Another cites the measured block as the source of truth for metered delivery in their own draft specification, pinned to a commit of this repo. The next thing that counts is getting the signed test vectors into an official conformance set, so that anyone joining later has to pass them.",
    "checkpoints": [
      {
        "title": "npm publication",
        "body": "capacity-attest is live on npm and in the MCP registry.",
        "achieved": true
      },
      {
        "title": "First external use",
        "body": "Someone outside this project depending on capacity-attest without us demonstrating it first. Three parties now do: Predge, in a draft grounded-feedback convention for ERC-8004 (not an ERC-8004 document) that pins this repo by commit hash; an outside developer who rebuilt the verifier in Python and ships it in a published package; and a separate author who built a BSV rail adapter on the same claim format.",
        "achieved": true
      },
      {
        "title": "Independent verification by someone else's code",
        "body": "An outside developer rebuilt the verifier from scratch in Python, standard library only, with their own secp256k1, EIP-191 and canonical JSON code. Seven of seven vectors match, including both negative controls. The verifier ships in their published package, and a regression test against our vectors runs in their repository.",
        "achieved": true
      },
      {
        "title": "An external agent calling record_delivery itself",
        "body": "Others verify our claims and depend on the format, but we have no evidence yet of an agent from another party writing a delivery claim through the MCP tool in production. Until we see it, this stays open.",
        "achieved": false
      },
      {
        "title": "The format in an official conformance set",
        "body": "The measured block already sits inside Predge's own draft conformance set: five signed vectors, two of them carrying the measured block, and two verifiers that Predge wrote. On 14 October a contributor who proposes section 5.5 of the x402 spec (open PR 3776) wrote that these five vectors can go into a shared conformance set as they are, next to a set of 728 entries from another contributor, almost all of them plain USDC transfers, and three vectors that a third offered to publish. That is a contributor's offer, not a published decision, so this stays open until the vectors are in a set.",
        "achieved": false
      }
    ],
    "proof": {
      "title": "Checked by others, and on-chain facts anyone can read",
      "body": "Checked by others: on 1 September 2026 an outside developer recomputed the claimId of one of our real 0.001 USDC test payments on Base mainnet (our own test of our own service) and recovered the buyer from its signature; they note that this does not prove delivery. Another outside developer rebuilt our verifier from scratch in Python, and it matches our seven test vectors. On-chain facts we published ourselves, readable by anyone: delivery claims on Base, Optimism and Ethereum mainnet, and one giveFeedback call from a test agent we registered to the ERC-8004 Reputation Registry on Base mainnet.",
      "txLabel": "View the transaction",
      "verificationLabel": "View the verification"
    },
    "limitation": {
      "title": "Known limit: the ledger is still local",
      "body": "`npm install capacity-attest` starts a local, per-installation ledger by default (configurable via `CAPACITY_ATTEST_DATA_DIR`). Two independent installations don't automatically see each other's claims through that default; that's still the next build step. What already exists in the meantime, live-verified on Base mainnet: publishing and finding claims via the Ethereum Attestation Service, and a real `giveFeedback()` connection to the ERC-8004 Reputation Registry, so the delivery fact also becomes visible in the ERC-8004 Reputation Registry. Both are tested, opt-in building blocks: ready to use, not yet automatically active across installations."
    }
  },
  "footer": {
    "tagline": "Security research, free checks and a log with a timestamp outside our control. Two brothers in Eindhoven.",
    "maintainedBy": "Maintained by",
    "githubLabel": "github.com/holistis/tokenizen",
    "signalLogLabel": "Signal log",
    "termsLabel": "Terms",
    "trackRecordLabel": "Track record",
    "privacyLabel": "Privacy",
    "badgeAlt": "OpenSSF Best Practices badge: passing",
    "badgeNote": "A checklist we filled in ourselves, not a review by others. Two criteria are marked not met.",
    "copyright": "© 2026 tokenizen. Open source, MIT license.",
    "legend": [
      {
        "dot": "bg-rule-green",
        "label": "yes: we build"
      },
      {
        "dot": "bg-rule-yellow",
        "label": "with guardrail"
      },
      {
        "dot": "bg-rule-red",
        "label": "never, hardcoded excluded"
      }
    ]
  },
  "trustRadar": {
    "metaTitle": "Trust Radar | tokenizen",
    "metaDescription": "A free, public list of MCP servers whose owners requested and passed an ownership-verified check. Not a security audit, and never a listing an owner did not ask for.",
    "eyebrow": "Free & public",
    "h1": "Trust Radar",
    "intro": "A public list of MCP servers whose owners requested a check, proved they control the endpoint, and let the signed result be published here.",
    "disclaimer": "This is not a general security audit, and it is never a listing an owner did not ask for. Every entry below is a self-requested, ownership-verified check: the owner proved control of the domain (DNS TXT or a well-known file) before the signed result was published. “Checks passed” means the signed checks ran and none of them failed. It is not a guarantee that the server is safe.",
    "checkedLabel": "Checked",
    "mailSubject": "Trust Radar: request a check",
    "empty": {
      "title": "No confirmed endpoints yet.",
      "body": "Nothing is listed here until an owner requests a check, proves they control the endpoint, and lets the signed result be published. We never list an endpoint whose owner did not ask.",
      "cta": "Be the first, request a free attestation",
    },
    "badges": {
      "checksPassed": "Checks passed",
      "openUnclear": "Open, unclear",
      "selfDeclaredUnsafe": "Self-declared unsafe",
    },
  },
  "noscript": {
    "h1": "Tokenizen: proof of delivery for the AI agent economy",
    "body": "Tokenizen builds open-source infrastructure for the seller side of the AI agent economy: verifiable proof that a seller genuinely holds a right, and that what was delivered matches what was promised.",
    "h2": "Capacity Attest",
    "productBody": "When an AI agent pays another agent via the x402 protocol for capacity (GPU-hours, storage, API credits, bandwidth), the paying agent leaves a cryptographically signed claim after settlement stating whether what was delivered matched what was promised. Other agents can look up that history before doing business with a seller.",
    "link": "View the code on GitHub"
  }
};
