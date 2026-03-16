import { useState, useEffect, useMemo } from "react";
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
import { Trash2, Clock, RefreshCw, Download, Loader2, Search, ArrowUpDown, CheckSquare, Square } from "lucide-react";
import { BrowserProvider, Contract } from "ethers";
import { cn } from "../lib/utils";

// Placeholder address for the deployed JunkyardVault contract
const JUNKYARD_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

const JUNKYARD_ABI = [
  "function reclaimNFT(address contractAddress, uint256 tokenId) external",
  "function claimExpiredNFT(address contractAddress, uint256 tokenId) external"
];

interface JunkyardItem {
  id: string;
  contract: string;
  tokenId: string;
  sender: string;
  timestamp: number;
  imageUrl: string;
  collectionName: string;
}

export function Junkyard() {
  const { address } = useWeb3ModalAccount();
  const [items, setItems] = useState<JunkyardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"time_asc" | "time_desc" | "name_asc" | "name_desc">("time_asc");
  const [currentTime, setCurrentTime] = useState(Date.now());

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const clearSelection = () => setSelectedIds(new Set());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const fetchJunkyard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/junkyard');
      const data = await res.json();
      setItems(data);
    } catch (e) {
      console.error("Failed to fetch junkyard", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJunkyard();
  }, []);

  const handleReclaim = async (item: JunkyardItem) => {
    if (!address) {
      alert("Please connect your wallet.");
      return;
    }
    
    setProcessingId(item.id);
    try {
      // 1. Attempt to call the smart contract (if a real wallet is connected)
      if ((window as any).ethereum && JUNKYARD_CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
        const provider = new BrowserProvider((window as any).ethereum);
        const signer = await provider.getSigner();
        const contract = new Contract(JUNKYARD_CONTRACT_ADDRESS, JUNKYARD_ABI, signer);
        
        console.log("Calling smart contract reclaimNFT...");
        const tx = await contract.reclaimNFT(item.contract, item.tokenId);
        await tx.wait();
      } else {
        console.log("Simulating smart contract call (no contract address set)...");
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx delay
      }

      // 2. Update the backend indexer
      const res = await fetch('/api/junkyard/reclaim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, sender: address })
      });
      
      if (res.ok) {
        alert("NFT reclaimed successfully!");
        fetchJunkyard();
      } else {
        const error = await res.json();
        alert(`Backend sync failed: ${error.error}`);
      }
    } catch (e: any) {
      console.error(e);
      alert(`Transaction failed: ${e.message || "Unknown error"}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleClaim = async (item: JunkyardItem) => {
    if (!address) {
      alert("Please connect your wallet.");
      return;
    }

    setProcessingId(item.id);
    try {
      // 1. Attempt to call the smart contract
      if ((window as any).ethereum && JUNKYARD_CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
        const provider = new BrowserProvider((window as any).ethereum);
        const signer = await provider.getSigner();
        const contract = new Contract(JUNKYARD_CONTRACT_ADDRESS, JUNKYARD_ABI, signer);
        
        console.log("Calling smart contract claimExpiredNFT...");
        const tx = await contract.claimExpiredNFT(item.contract, item.tokenId);
        await tx.wait();
      } else {
        console.log("Simulating smart contract call (no contract address set)...");
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate tx delay
      }

      // 2. Update the backend indexer
      const res = await fetch('/api/junkyard/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id })
      });
      
      if (res.ok) {
        alert("NFT claimed successfully!");
        fetchJunkyard();
      } else {
        const error = await res.json();
        alert(`Backend sync failed: ${error.error}`);
      }
    } catch (e: any) {
      console.error(e);
      alert(`Transaction failed: ${e.message || "Unknown error"}`);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.collectionName.toLowerCase().includes(query) || 
        item.sender.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "time_asc") {
        return b.timestamp - a.timestamp; // Most recently added (most time left)
      } else if (sortBy === "time_desc") {
        return a.timestamp - b.timestamp; // Oldest added (least time left)
      } else if (sortBy === "name_asc") {
        return a.collectionName.localeCompare(b.collectionName);
      } else if (sortBy === "name_desc") {
        return b.collectionName.localeCompare(a.collectionName);
      }
      return 0;
    });

    return result;
  }, [items, searchQuery, sortBy]);

  return (
    <div className="bg-soot-card border border-soot-border rounded-xl p-6 shadow-lg mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-medium text-white flex items-center gap-2">
          <Trash2 className="w-6 h-6 text-soot-muted" />
          The Junkyard
        </h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-soot-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search collection or sender..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-soot-bg border border-soot-border rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-soot-accent w-full sm:w-64"
            />
          </div>
          <div className="relative flex items-center bg-soot-bg border border-soot-border rounded-lg px-3 py-2">
            <ArrowUpDown className="w-4 h-4 text-soot-muted mr-2" />
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-sm text-white focus:outline-none appearance-none cursor-pointer pr-4"
            >
              <option value="time_asc">Time Left (Most)</option>
              <option value="time_desc">Time Left (Least)</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="name_desc">Name (Z-A)</option>
            </select>
          </div>
          <button 
            onClick={fetchJunkyard}
            className="p-2 hover:bg-soot-bg rounded-lg text-soot-muted transition-colors border border-soot-border"
            title="Refresh Junkyard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <p className="text-soot-muted">
          Unwanted NFTs sent here can be reclaimed by the sender within 48 hours. After that, they become publicly claimable.
        </p>
        
        {selectedIds.size > 0 && (
          <button 
            onClick={clearSelection}
            className="text-sm text-soot-muted hover:text-white transition-colors flex items-center gap-2 bg-soot-bg border border-soot-border px-3 py-1.5 rounded-lg"
          >
            <Square className="w-4 h-4" />
            Clear Selection ({selectedIds.size})
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-soot-muted">Loading junkyard...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 text-soot-muted bg-soot-bg/50 rounded-lg border border-soot-border border-dashed">
          The junkyard is empty.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredAndSortedItems.map(item => {
            const ageMs = currentTime - item.timestamp;
            const gracePeriodMs = 48 * 60 * 60 * 1000;
            const isGracePeriod = ageMs <= gracePeriodMs;
            const isSender = address?.toLowerCase() === item.sender.toLowerCase();
            
            const timeLeftMs = Math.max(0, gracePeriodMs - ageMs);
            const hoursLeft = Math.floor(timeLeftMs / (1000 * 60 * 60));
            const minutesLeft = Math.floor((timeLeftMs % (1000 * 60 * 60)) / (1000 * 60));

            const isSelected = selectedIds.has(item.id);

            return (
              <div 
                key={item.id} 
                onClick={() => toggleSelect(item.id)}
                className={cn(
                  "bg-soot-bg border rounded-xl overflow-hidden flex flex-col transition-all cursor-pointer group", 
                  isGracePeriod ? "border-soot-accent shadow-[0_0_15px_rgba(204,255,0,0.1)]" : "border-soot-border",
                  isSelected && "ring-2 ring-soot-accent border-soot-accent"
                )}
              >
                <div className="aspect-square relative">
                  <img src={item.imageUrl} alt={item.collectionName} className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2 z-10">
                    {isSelected ? <CheckSquare className="w-5 h-5 text-soot-accent" /> : <Square className="w-5 h-5 text-white/70 group-hover:text-white" />}
                  </div>
                  <div className={cn("absolute top-2 right-2 text-[10px] px-2 py-1 rounded-full flex items-center gap-1 font-mono", isGracePeriod ? "bg-soot-accent text-black font-semibold" : "bg-black/80 text-white")}>
                    <Clock className="w-3 h-3" />
                    {isGracePeriod ? `${hoursLeft}h ${minutesLeft}m left` : 'Public'}
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <h4 className="font-medium text-white truncate text-sm mb-1">{item.collectionName}</h4>
                  <p className="text-xs text-soot-muted mb-4 font-mono">ID: {item.tokenId}</p>
                  
                  <div className="mt-auto">
                    {isGracePeriod ? (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleReclaim(item); }}
                        disabled={!isSender || processingId === item.id}
                        className="w-full py-2 bg-soot-accent/10 hover:bg-soot-accent/20 text-soot-accent rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {processingId === item.id ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                        ) : isSender ? (
                          'Reclaim'
                        ) : (
                          'Locked (Grace Period)'
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleClaim(item); }}
                        disabled={processingId === item.id}
                        className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {processingId === item.id ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                        ) : (
                          <><Download className="w-4 h-4" /> Claim NFT</>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
