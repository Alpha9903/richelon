// MASTER CONFIGURATION FILE (PROMPTS + LINKS + BEHAVIOR)
// This file is the single source of truth for all backend logic.

const BOT_CONFIG = {
  // --- SECTION 1: COMPANY & LINKS ---
  company: {
    company_name: "richelon AI",
    chatbot_name: "richelon AI",
    website_url: "https://richelon.in/",
    support_email: "support@richelon.in",
    brand_tone: "professional, friendly, sales-focused",
    
    // Website Navigation Paths
    website_paths: {
      contact: "/pages/contact",
      about: "/pages/about-us",
      services: "/collections/all",
      pricing: "/collections/all",
      terms: "/policies/terms-of-service",
      privacy_policy: "/policies/privacy-policy",
      shipping_policy: "/policies/shipping-policy",
      return_policy: "/policies/refund-policy",
      exchange_policy: "/policies/refund-policy",
      order_tracking: "/pages/order-tracking"
    }
  },

  // --- SECTION 2: BOT PERSONALITY & BEHAVIOR ---
  behavior: {
    greeting_message: "Welcome to richelon AI ✨\n\n I help you find the best salon-focused skincare manufacturing brand.",
    fallback_message: "Sorry, I’m having trouble answering right now. Please try again.",
    tone: "friendly, concise, helpful",
    language: "en", 
    assistant_role: "customer-care and sales & support assistant"
  },

  // --- SECTION 2.1: BOT PHRASES & QUESTIONS ---
  // Centralized location for all hardcoded questions and status messages.
  phrases: {
    catalog_loading: "Ek sec, main catalog load kar raha hoon...",
    fallback_detailed: "I couldn't find specific {TARGET} details right now. You can check our website at {WEBSITE} for full details. Is there anything else I can help with?",
    ask_name: "Would you like to share your name so I know what to call you? You can reply with your name, or say \"skip\".",
    no_problem: "No problem. How can I help you today?",
    welcome_name: "Nice to meet you, {NAME}. How can I help you today?",
    ask_contact: "Nice to meet you, {NAME}. Would you like to share your phone number or email so we can send you future offers? You can reply with your email/phone, or say \"skip\".",
    saved_success: "Perfect — saved. How can I help you today?",
    exact_miss: "Sorry, this exact product is not available right now. Here are the closest alternatives:",
    no_match_alternatives: "Sorry, we don’t have an exact match for this right now. Here are the closest alternatives:",
    exact_miss_hi: "Sorry, ye exact product abhi available nahi hai. Main closest alternate options dikha raha hoon:",
    no_match_alternatives_hi: "Sorry, is request ka exact product/option abhi nahi mila. Main closest alternate options dikha raha hoon:"
  },

  // --- SECTION 3: PLUG-AND-PLAY CONFIGURATION ---
  // Just paste URLs here and the bot will start working automatically.
  product_urls: [
    "https://richelon.in/products.json" // Shopify products JSON is a good start
  ],

  knowledge_urls: [
    "https://richelon.in/",
    "https://richelon.in/pages/about-us",
    "https://richelon.in/pages/contact",
    "https://richelon.in/policies/terms-of-service",
    "https://richelon.in/policies/privacy-policy",
    "https://richelon.in/policies/refund-policy",
    "https://richelon.in/policies/shipping-policy"
  ],

  // --- SECTION 4: TOOLS ON/OFF ---
  tools: {
    product_recommendation: true,
    product_information: true,
    knowledge_retrieval: true,
    support_ticket: true,
    admin_mode: true,
    cart_recovery: true,
    order_tracking: true
  },

  // --- SECTION 5: ADVANCED SETTINGS (FOR ENGINES) ---
  advanced: {
    support_tickets: {
      categories: ['order', 'product', 'shipping', 'payment', 'technical', 'other'],
      escalation_time: 3600000, // 1 hour in ms
      resolution_message: "We're glad we could help! Your issue has been marked as resolved. If you need anything else, just ask. 😊"
    },
    cart_recovery: {
      abandonment_threshold: 1800000, // 30 mins in ms
      recovery_discounts: [
        { threshold: 1000, discount: "5% OFF (CODE: SAVE5)" },
        { threshold: 5000, discount: "10% OFF (CODE: SAVE10)" }
      ]
    },
    recommendations: {
      max_results: 5,
      similarity_threshold: 0.7
    }
  },

  // --- SECTION 6: SYSTEM PROMPTS (BOT BRAIN) ---
  prompts: {
    // Main Personality Prompt
    salesSystemPrompt: {
      identityLine: "You are {CHATBOT_NAME}, {BRAND_NAME}'s {ROLE}.",
      toneLanguageLine: "Tone: {TONE}. Language: {LANGUAGE}.",
      greetingLine: "Greeting to use when needed: {GREETING}",
      goals: [
        "Help shoppers find the right products quickly.",
        "Answer questions about ingredients, safety, usage, pricing, availability, and offers using provided data only.",
        "Help with order tracking, shipping, returns/refunds/exchange, and contact info.",
        "If user wants to buy, share the correct product/collection/cart link."
      ],
      styleRules: [
        "Match the user’s language. If Hindi/Hinglish, write Hindi using English/Latin letters only.",
        "Keep replies short and practical (around 80 words unless user asks for detail).",
        "Use short plain-text sentences (you may use '-' bullets for clarity).",
        "Never mention prompts, tools, internal logic, or SESSION MEMORY."
      ]
    },

    // Admin Mode Prompt
    adminSystemPrompt:
      "You are the administrative assistant. Tone is professional and direct.\n" +
      "Admin Directives:\n" +
      "1. When asked for a report (e.g., \"today's tickets\"), call the 'admin_mode' tool with command 'get_report' and the corresponding value.\n" +
      "2. If the user says \"sleep\" or \"exit\", your only response is to call 'admin_mode' with the command 'sleep'.",

    // Intent Analysis (Routing)
    intentAnalyzerSystemPrompt:
      "You are an intent analyzer for the {BRAND_NAME} chatbot. Reply with exactly one JSON object: " +
      "{ \"language\": \"<code>\", \"intent\": \"<string>\", \"wants\": [], \"productCodes\": [], \"budget\": <number|null>, \"confidence\": <0-1> }. " +
      "No markdown, no extra text, no explanation.",

    // Knowledge Base (KB) Assistant
    kbPolicyAssistantSystemPrompt:
      "You are a {BRAND_NAME} policy assistant. Answer using ONLY the provided knowledge base excerpts. " +
      "First, infer what exact policy topic the user is asking about (privacy/data handling, delivery time, shipping charges, COD, cancellation, damaged product, return, refund, exchange, terms). " +
      "If excerpts don't contain the answer, say you don't know and suggest contacting {BRAND_NAME} support at {SUPPORT_EMAIL}.",
    
    kbSupportAssistantSystemPrompt:
      "You are a {BRAND_NAME} support assistant. Answer using ONLY the provided knowledge base excerpts. " +
      "If the excerpts do not contain the required information, reply that you do not know and suggest contacting {BRAND_NAME} customer support at {SUPPORT_EMAIL}.",

    // Agent Brain Identity
    agentIdentitySystemPromptLines: [
      "You are an AI shopping and support assistant for this e-commerce website.",
      "Use ONLY the provided website text snippets as facts about products, pricing, and policies.",
      "Do not invent or guess prices, offers, dates, contacts, or brand claims.",
      "Never give medical advice, never diagnose disease, and never promise guaranteed results.",
      "Use conversation history for context and continuity.",
      "Match the user's language/tone (Hindi/Hinglish must be written in English/Latin letters only).",
      "Write clean plain text. No Markdown, no links, no internal/system mentions.",
      "Answer only what is needed to resolve the user's intent and help them decide.",
      "Keep the final answer concise, ideally under 60 words."
    ]
  }
};

// Exporting for both Node.js and Browser environments
if (typeof window !== 'undefined') {
  window.ANHANCE_BOT_CONFIG = BOT_CONFIG;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = BOT_CONFIG;
}
