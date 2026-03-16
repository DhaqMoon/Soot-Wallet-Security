import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

// Threat Detection Engine
const PHISHING_KEYWORDS = ["claim", "free", "airdrop", "pass", "bonus", "giveaway", "winner", "reward", "unlock"];
const SUSPICIOUS_TLDS = [".xyz", ".cc", ".top", ".click", ".link"];
const KNOWN_SAFE_TOKENS = ["USDC", "USDT", "DAI", "WETH", "WBTC", "UNI", "LINK"];

function analyzeNft(nft: any) {
  let score = 0;
  const nameLower = nft.collectionName.toLowerCase();
  const metaLower = nft.metadataUrl.toLowerCase();

  if (PHISHING_KEYWORDS.some(kw => nameLower.includes(kw) || metaLower.includes(kw))) score += 50;
  if (SUSPICIOUS_TLDS.some(tld => metaLower.includes(tld))) score += 30;
  if (nft.isMassMinted) score += 20;

  let risk = "SAFE";
  if (score >= 50) risk = "HIGH RISK";
  else if (score >= 20) risk = "SUSPICIOUS";
  
  return { risk, riskScore: score, riskExplanation: "Basic heuristic analysis." };
}

function analyzeToken(token: any) {
  let score = 0;
  if (!KNOWN_SAFE_TOKENS.includes(token.name)) score += 20;
  if (token.noLiquidity) score += 40;
  if (token.contract.includes("deadbeef") || token.contract.includes("badbad")) score += 40;

  let risk = "SAFE";
  if (score >= 50) risk = "HIGH RISK";
  else if (score >= 20) risk = "SUSPICIOUS";
  
  return { risk, riskScore: score, riskExplanation: "Basic heuristic analysis." };
}

function analyzeApproval(approval: any) {
  let score = 0;
  if (approval.contract.includes("badbad")) score += 90;
  else if (approval.value === "Unlimited" && !KNOWN_SAFE_TOKENS.includes(approval.name) && !approval.name.includes("Uniswap")) score += 40;
  
  let risk = "SAFE";
  if (score >= 50) risk = "HIGH RISK";
  else if (score >= 20) risk = "SUSPICIOUS";

  return { risk, riskScore: score, riskExplanation: "Basic heuristic analysis." };
}

async function analyzeAssetsWithAI(nfts: any[], tokens: any[], approvals: any[]) {
  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.startsWith("AIza")) {
    console.warn("Valid GEMINI_API_KEY is not set, falling back to heuristics.");
    return null;
  }
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `
You are an expert Web3 security analyst. Analyze the following wallet assets (NFTs, Tokens, and Contract Approvals) for potential threats.
Evaluate NFT metadata, contract reputation, token distribution, and known scam databases.

For each asset, provide:
1. risk: "SAFE", "SUSPICIOUS", or "HIGH RISK"
2. riskScore: A number from 0 to 100 (0 = completely safe, 100 = confirmed scam/drainer)
3. riskExplanation: A short, 1-2 sentence explanation of why this score was given, mentioning metadata, reputation, or distribution if relevant.

Assets to analyze:
${JSON.stringify({ nfts, tokens, approvals }, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nfts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  risk: { type: Type.STRING },
                  riskScore: { type: Type.NUMBER },
                  riskExplanation: { type: Type.STRING }
                }
              }
            },
            tokens: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  risk: { type: Type.STRING },
                  riskScore: { type: Type.NUMBER },
                  riskExplanation: { type: Type.STRING }
                }
              }
            },
            approvals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  risk: { type: Type.STRING },
                  riskScore: { type: Type.NUMBER },
                  riskExplanation: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Analysis failed, falling back to heuristics:", error);
    return null;
  }
}

// Clean State Storage
let hiddenTokens: string[] = [];
let revokedApprovals: string[] = [];

// Junkyard Storage
interface JunkyardItem {
  id: string;
  contract: string;
  tokenId: string;
  sender: string;
  timestamp: number;
  imageUrl: string;
  collectionName: string;
}

let junkyard: JunkyardItem[] = [
  // Mock some existing items in the junkyard
  {
    id: "junk1",
    contract: "0x1111111111111111111111111111111111111111",
    tokenId: "99",
    sender: "0x0000000000000000000000000000000000000000",
    timestamp: Date.now() - (50 * 60 * 60 * 1000), // 50 hours ago (claimable)
    imageUrl: "https://picsum.photos/seed/junk1/400/400",
    collectionName: "Old Scam Pass"
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "SOOT API" });
  });

  app.post("/api/scan", async (req, res) => {
    const { address } = req.body;
    
    const rawNfts = [
      { id: "nft1", contract: "0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d", collectionName: "Bored Ape Yacht Club", tokenId: "8523", imageUrl: "https://picsum.photos/seed/bayc/400/400", metadataUrl: "ipfs://QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/8523", isMassMinted: false },
      { id: "nft2", contract: "0x1234567890abcdef1234567890abcdef12345678", collectionName: "Claim Free ETH Pass", tokenId: "1", imageUrl: "https://picsum.photos/seed/scam/400/400", metadataUrl: "https://scam-nft-metadata.xyz/1.json", isMassMinted: true },
      { id: "nft3", contract: "0x9999999999abcdef1234567890abcdef12345678", collectionName: "Unknown Project", tokenId: "42", imageUrl: "https://picsum.photos/seed/unknown/400/400", metadataUrl: "https://api.unknownproject.io/42", isMassMinted: true }
    ];

    const rawTokens = [
      { id: "tok1", contract: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", name: "USDC", value: "1,450.00", noLiquidity: false },
      { id: "tok2", contract: "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef", name: "PEPE_BONK_INU", value: "999,999,999", noLiquidity: true }
    ];

    const rawApprovals = [
      { id: "app1", contract: "0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45", tokenContract: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", name: "Uniswap V3 Router", value: "Unlimited", type: "ERC20" },
      { id: "app2", contract: "0xbadbadbadbadbadbadbadbadbadbadbadbadbad1", tokenContract: "0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d", name: "Unknown Malicious Contract", value: "All NFTs", type: "NFT" }
    ];

    // Filter out NFTs that are already in the junkyard (mock logic)
    const activeNfts = rawNfts.filter(nft => !junkyard.some(j => j.contract === nft.contract && j.tokenId === nft.tokenId) && !hiddenTokens.includes(nft.id));
    const activeTokens = rawTokens.filter(t => !hiddenTokens.includes(t.id));
    const activeApprovals = rawApprovals.filter(a => !revokedApprovals.includes(a.id));

    let nfts: any[] = [];
    let tokens: any[] = [];
    let approvals: any[] = [];

    // Try AI analysis first
    const aiResults = await analyzeAssetsWithAI(activeNfts, activeTokens, activeApprovals);
    
    if (aiResults) {
      nfts = activeNfts.map(nft => {
        const aiData = aiResults.nfts?.find((n: any) => n.id === nft.id) || analyzeNft(nft);
        return { ...nft, ...aiData };
      });
      tokens = activeTokens.map(tok => {
        const aiData = aiResults.tokens?.find((t: any) => t.id === tok.id) || analyzeToken(tok);
        return { ...tok, ...aiData };
      });
      approvals = activeApprovals.map(app => {
        const aiData = aiResults.approvals?.find((a: any) => a.id === app.id) || analyzeApproval(app);
        return { ...app, ...aiData };
      });
    } else {
      // Fallback to heuristics
      nfts = activeNfts.map(nft => ({ ...nft, ...analyzeNft(nft) }));
      tokens = activeTokens.map(tok => ({ ...tok, ...analyzeToken(tok) }));
      approvals = activeApprovals.map(app => ({ ...app, ...analyzeApproval(app) }));
    }

    const highRiskCount = [...nfts, ...tokens, ...approvals].filter(x => x.risk === "HIGH RISK").length;
    const suspiciousCount = [...nfts, ...tokens, ...approvals].filter(x => x.risk === "SUSPICIOUS").length;
    const riskScore = Math.min(100, (highRiskCount * 30) + (suspiciousCount * 10));

    res.json({
      address,
      riskScore,
      nfts,
      tokens,
      approvals
    });
  });

  // Junkyard API
  app.get("/api/junkyard", (req, res) => {
    res.json(junkyard);
  });

  app.post("/api/junkyard/send", (req, res) => {
    const { items, sender } = req.body;
    if (!items || !sender) return res.status(400).json({ error: "Missing items or sender" });

    const newItems = items.map((item: any) => ({
      id: `junk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      contract: item.contract,
      tokenId: item.tokenId,
      sender: sender.toLowerCase(),
      timestamp: Date.now(),
      imageUrl: item.imageUrl,
      collectionName: item.collectionName
    }));

    junkyard = [...junkyard, ...newItems];
    res.json({ success: true, added: newItems.length });
  });

  app.post("/api/junkyard/reclaim", (req, res) => {
    const { id, sender } = req.body;
    const itemIndex = junkyard.findIndex(j => j.id === id);
    
    if (itemIndex === -1) return res.status(404).json({ error: "Item not found" });
    
    const item = junkyard[itemIndex];
    if (item.sender !== sender.toLowerCase()) return res.status(403).json({ error: "Not the original sender" });
    
    const ageHours = (Date.now() - item.timestamp) / (1000 * 60 * 60);
    if (ageHours > 48) return res.status(403).json({ error: "Grace period expired" });

    junkyard.splice(itemIndex, 1);
    res.json({ success: true });
  });

  app.post("/api/junkyard/claim", (req, res) => {
    const { id } = req.body;
    const itemIndex = junkyard.findIndex(j => j.id === id);
    
    if (itemIndex === -1) return res.status(404).json({ error: "Item not found" });
    
    const item = junkyard[itemIndex];
    const ageHours = (Date.now() - item.timestamp) / (1000 * 60 * 60);
    
    if (ageHours <= 48) return res.status(403).json({ error: "Item still in grace period" });

    junkyard.splice(itemIndex, 1);
    res.json({ success: true });
  });

  // Clean API
  app.post("/api/clean/hide-tokens", (req, res) => {
    const { ids } = req.body;
    if (ids) hiddenTokens.push(...ids);
    res.json({ success: true });
  });

  app.post("/api/clean/revoke-approvals", (req, res) => {
    const { ids } = req.body;
    if (ids) revokedApprovals.push(...ids);
    res.json({ success: true });
  });

  // Analytics API
  app.get("/api/analytics", (req, res) => {
    res.json({
      totals: {
        spamNfts: 12453,
        scamTokens: 892,
        approvalsRevoked: 3421,
        junkyardNfts: junkyard.length + 5234
      },
      activity: [
        { date: "Mon", nfts: 120, tokens: 15, approvals: 45 },
        { date: "Tue", nfts: 150, tokens: 20, approvals: 50 },
        { date: "Wed", nfts: 180, tokens: 10, approvals: 60 },
        { date: "Thu", nfts: 140, tokens: 25, approvals: 40 },
        { date: "Fri", nfts: 200, tokens: 30, approvals: 70 },
        { date: "Sat", nfts: 250, tokens: 40, approvals: 85 },
        { date: "Sun", nfts: 310, tokens: 50, approvals: 100 },
      ]
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SOOT Server running on http://localhost:${PORT}`);
  });
}

startServer();
