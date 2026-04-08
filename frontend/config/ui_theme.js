// Frontend Theme Config (single file)
// This file is the single source of truth for all UI-related settings.

window.ANHANCE_UI_THEME = {
  // --- CHATBOT INFO ---
  chatbotName: "richelon AI",
  chatbotSubtitle: "The best salon-focused skincare manufacturing brand.",
  logoUrl: "/logo.avif",
  pageTitle: "Richelon AI Sales & Support Assistant",

  // --- STYLES ---
  fonts: {
    primary: "'Inter', sans-serif",
    headings: "'Inter', sans-serif"
  },

  buttonStyles: {
    borderRadius: "30px",
    padding: "10px 20px",
    fontWeight: "600"
  },

  chatbotUi: {
    width: "372px",
    height: "590px",
    borderRadius: "20px",
    shadow: "0 10px 30px rgba(4, 6, 20, 0.6)"
  },

  // --- COLORS (HEX) ---
  colors: {
    bgTop: "#F9F9F9",
    bgMiddle: "#FFFFFF",
    bgBottom: "#F4F4F4",
    chatBg: "#FFFFFF",
    headerBg: "#FFFFFF",
    headerBorder: "#EEEEEE",
    text: "#000000",
    textMuted: "rgba(0, 0, 0, 0.6)",
    accent: "#004733", // Richelon dark green accent
    accentHover: "#003627",
    botMsgBg: "#F5F5F5",
    botMsgText: "#333333",
    userMsgBg: "#004733", // Using the dark green for user messages
    userMsgText: "#FFFFFF",
    inputBg: "#FFFFFF",
    inputBorder: "#E0E0E0",
    inputContainerBg: "#FFFFFF",
    inputText: "#333333",
    placeholder: "rgba(0, 0, 0, 0.4)",
    teaserBg: "#004733",
    teaserText: "#FFFFFF",
    scrollThumb: "rgba(0, 0, 0, 0.1)",
    poweredBy: "rgba(0, 0, 0, 0.4)",
    poweredByLink: "rgba(0, 0, 0, 0.6)",
    cardBg: "#FFFFFF",
    cardImageBg: "#F9F9F9",
    agentGradientStart: "#004733",
    agentGradientEnd: "#006B4D",
    agentBorder: "#004733"
  }
};
