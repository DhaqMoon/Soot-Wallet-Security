import { useState } from "react";
import { AlertTriangle, ShieldCheck, Image as ImageIcon, Coins, FileSignature, ExternalLink, EyeOff, Flag, Trash2, ShieldX, CheckSquare, Square, Sparkles, Loader2, CheckCircle } from "lucide-react";
import { cn } from "../lib/utils";
import { BrowserProvider, Contract } from "ethers";
import { useWeb3ModalAccount } from '@web3modal/ethers/react';

interface NftItem {
  id: string;
  contract: string;
  collectionName: string;
  tokenId: string;
  imageUrl: string;
  metadataUrl: string;
  risk: "SAFE" | "SUSPICIOUS" | "HIGH RISK";
  riskScore?: number;
  riskExplanation?: string;
}

interface ScanItem {
  id: string;
  contract: string;
  name: string;
  value: string;
  risk: "SAFE" | "SUSPICIOUS" | "HIGH RISK";
  riskScore?: number;
  riskExplanation?: string;
}

interface ApprovalItem {
  id: string;
  contract: string;
  tokenContract: string;
  name: string;
  value: string;
  type: "ERC20" | "NFT";
  risk: "SAFE" | "SUSPICIOUS" | "HIGH RISK";
  riskScore?: number;
  riskExplanation?: string;
}

interface ScanData {
  nfts: NftItem[];
  tokens: ScanItem[];
  approvals: ApprovalItem[];
}

function RiskBadge({ risk, score }: { risk: ScanItem['risk'], score?: number }) {
  return (
    <div className="flex items-center gap-1">
      <span className={cn(
        "text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold",
        risk === "HIGH RISK" ? "bg-soot-danger/20 text-soot-danger" : 
        risk === "SUSPICIOUS" ? "bg-soot-warning/20 text-soot-warning" : 
        "bg-emerald-500/20 text-emerald-500"
      )}>
        {risk}
      </span>
      {score !== undefined && (
        <span className={cn(
          "text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/50 border",
          risk === "HIGH RISK" ? "text-soot-danger border-soot-danger/30" : 
          risk === "SUSPICIOUS" ? "text-soot-warning border-soot-warning/30" : 
          "text-emerald-500 border-emerald-500/30"
        )}>
          {score}/100
        </span>
      )}
    </div>
  );
}

function NftGridSection({ items, selectedIds, toggleSelect, onSelectAll, onDeselectAll }: { items: NftItem[], selectedIds: Set<string>, toggleSelect: (id: string) => void, onSelectAll: (ids: string[]) => void, onDeselectAll: (ids: string[]) => void }) {
  const allSelected = items.length > 0 && items.every(item => selectedIds.has(item.id));

  return (
    <div className="mb-8 last:mb-0">
      <div className="flex items-center justify-between mb-4 border-b border-soot-border pb-2">
        <h3 className="text-lg font-medium text-white flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-soot-muted" />
          NFTs <span className="text-sm text-soot-muted ml-2">({items.length})</span>
        </h3>
        {items.length > 0 && (
          <button 
            onClick={() => allSelected ? onDeselectAll(items.map(i => i.id)) : onSelectAll(items.map(i => i.id))}
            className="text-xs text-soot-muted hover:text-white transition-colors flex items-center gap-1"
          >
            {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            {allSelected ? "Deselect All" : "Select All"}
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((item) => {
          const isSelected = selectedIds.has(item.id);
          return (
            <div 
              key={item.id} 
              onClick={() => toggleSelect(item.id)}
              className={cn(
                "bg-soot-card border hover:border-soot-muted transition-colors rounded-xl overflow-hidden group flex flex-col cursor-pointer relative",
                isSelected ? "border-soot-accent ring-1 ring-soot-accent" : "border-soot-border"
              )}
            >
              <div className="absolute top-2 left-2 z-10">
                <button className="text-white drop-shadow-md">
                  {isSelected ? <CheckSquare className="w-5 h-5 text-soot-accent" /> : <Square className="w-5 h-5 text-white/70 group-hover:text-white" />}
                </button>
              </div>
              <div className="relative aspect-square bg-soot-bg">
                <img 
                  src={item.imageUrl} 
                  alt={item.collectionName} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <RiskBadge risk={item.risk} score={item.riskScore} />
                </div>
              </div>
              <div className="p-4 flex flex-col flex-grow">
                <h4 className="font-medium text-white truncate" title={item.collectionName}>
                  {item.collectionName}
                </h4>
                <p className="text-sm text-soot-muted mb-3">Token ID: {item.tokenId}</p>
                
                {item.riskExplanation && (
                  <div className="mb-3 p-2 bg-soot-bg/50 rounded text-xs text-soot-muted border border-soot-border/50">
                    <span className="text-white/70 font-medium block mb-1">AI Analysis:</span>
                    {item.riskExplanation}
                  </div>
                )}
                
                <div className="mt-auto space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-soot-bg/50 p-2 rounded">
                    <span className="text-soot-muted">Contract</span>
                    <span className="font-mono text-white">{item.contract.slice(0, 6)}...{item.contract.slice(-4)}</span>
                  </div>
                  <a 
                    href={item.metadataUrl.startsWith('ipfs://') ? `https://ipfs.io/ipfs/${item.metadataUrl.slice(7)}` : item.metadataUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex justify-between items-center bg-soot-bg/50 p-2 rounded hover:bg-soot-bg transition-colors text-soot-accent"
                  >
                    <span>Metadata</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="col-span-full text-center py-6 text-soot-muted text-sm bg-soot-bg/50 rounded-lg border border-soot-border border-dashed">
            No NFTs found.
          </div>
        )}
      </div>
    </div>
  );
}

function ResultSection({ title, icon: Icon, items, valueLabel, selectedIds, toggleSelect, onSelectAll, onDeselectAll }: { title: string, icon: any, items: ScanItem[], valueLabel: string, selectedIds: Set<string>, toggleSelect: (id: string) => void, onSelectAll: (ids: string[]) => void, onDeselectAll: (ids: string[]) => void }) {
  const allSelected = items.length > 0 && items.every(item => selectedIds.has(item.id));

  return (
    <div className="mb-8 last:mb-0">
      <div className="flex items-center justify-between mb-4 border-b border-soot-border pb-2">
        <h3 className="text-lg font-medium text-white flex items-center gap-2">
          <Icon className="w-5 h-5 text-soot-muted" />
          {title} <span className="text-sm text-soot-muted ml-2">({items.length})</span>
        </h3>
        {items.length > 0 && (
          <button 
            onClick={() => allSelected ? onDeselectAll(items.map(i => i.id)) : onSelectAll(items.map(i => i.id))}
            className="text-xs text-soot-muted hover:text-white transition-colors flex items-center gap-1"
          >
            {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            {allSelected ? "Deselect All" : "Select All"}
          </button>
        )}
      </div>
      
      <div className="grid gap-3">
        {items.map((item) => {
          const isSelected = selectedIds.has(item.id);
          return (
            <div 
              key={item.id} 
              onClick={() => toggleSelect(item.id)}
              className={cn(
                "bg-soot-card border hover:border-soot-muted transition-colors rounded-lg p-4 flex items-center justify-between group cursor-pointer",
                isSelected ? "border-soot-accent ring-1 ring-soot-accent" : "border-soot-border"
              )}
            >
              <div className="flex items-center gap-4">
                <button className="text-soot-muted">
                  {isSelected ? <CheckSquare className="w-5 h-5 text-soot-accent" /> : <Square className="w-5 h-5 group-hover:text-white" />}
                </button>
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  item.risk === "HIGH RISK" ? "bg-soot-danger/10 text-soot-danger" : 
                  item.risk === "SUSPICIOUS" ? "bg-soot-warning/10 text-soot-warning" : 
                  "bg-emerald-500/10 text-emerald-500"
                )}>
                  {item.risk === "HIGH RISK" || item.risk === "SUSPICIOUS" ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                
                <div>
                  <h4 className="font-medium text-white">{item.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-mono text-soot-muted">
                      {item.contract.slice(0, 6)}...{item.contract.slice(-4)}
                    </span>
                    <RiskBadge risk={item.risk} score={item.riskScore} />
                  </div>
                  {item.riskExplanation && (
                    <p className="text-xs text-soot-muted mt-2 max-w-md">
                      <span className="text-white/70 font-medium">AI Analysis:</span> {item.riskExplanation}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-xs text-soot-muted mb-1">{valueLabel}</p>
                <p className="font-mono text-sm text-white">{item.value}</p>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="text-center py-6 text-soot-muted text-sm bg-soot-bg/50 rounded-lg border border-soot-border border-dashed">
            No {title.toLowerCase()} found.
          </div>
        )}
      </div>
    </div>
  );
}

function ApprovalSection({ title, icon: Icon, items, selectedIds, toggleSelect, onSelectAll, onDeselectAll }: { title: string, icon: any, items: ApprovalItem[], selectedIds: Set<string>, toggleSelect: (id: string) => void, onSelectAll: (ids: string[]) => void, onDeselectAll: (ids: string[]) => void }) {
  const [revoking, setRevoking] = useState<Set<string>>(new Set());
  const allSelected = items.length > 0 && items.every(item => selectedIds.has(item.id));

  const handleRevoke = async (item: ApprovalItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!(window as any).ethereum) {
      alert("Please install a Web3 wallet like MetaMask to revoke approvals.");
      return;
    }

    try {
      setRevoking(prev => new Set(prev).add(item.id));
      const provider = new BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();

      if (item.type === "ERC20") {
        const abi = ["function approve(address spender, uint256 amount) public returns (bool)"];
        const contract = new Contract(item.tokenContract, abi, signer);
        const tx = await contract.approve(item.contract, 0);
        await tx.wait();
      } else if (item.type === "NFT") {
        const abi = ["function setApprovalForAll(address operator, bool approved) public"];
        const contract = new Contract(item.tokenContract, abi, signer);
        const tx = await contract.setApprovalForAll(item.contract, false);
        await tx.wait();
      }
      
      alert("Approval revoked successfully!");
    } catch (error) {
      console.error("Revocation failed:", error);
      alert("Transaction failed or was rejected.");
    } finally {
      setRevoking(prev => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  return (
    <div className="mb-8 last:mb-0">
      <div className="flex items-center justify-between mb-4 border-b border-soot-border pb-2">
        <h3 className="text-lg font-medium text-white flex items-center gap-2">
          <Icon className="w-5 h-5 text-soot-muted" />
          {title} <span className="text-sm text-soot-muted ml-2">({items.length})</span>
        </h3>
        {items.length > 0 && (
          <button 
            onClick={() => allSelected ? onDeselectAll(items.map(i => i.id)) : onSelectAll(items.map(i => i.id))}
            className="text-xs text-soot-muted hover:text-white transition-colors flex items-center gap-1"
          >
            {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            {allSelected ? "Deselect All" : "Select All"}
          </button>
        )}
      </div>
      
      <div className="grid gap-3">
        {items.map((item) => {
          const isSelected = selectedIds.has(item.id);
          const isRevoking = revoking.has(item.id);
          return (
            <div 
              key={item.id} 
              onClick={() => toggleSelect(item.id)}
              className={cn(
                "bg-soot-card border hover:border-soot-muted transition-colors rounded-lg p-4 flex items-center justify-between group cursor-pointer",
                isSelected ? "border-soot-accent ring-1 ring-soot-accent" : "border-soot-border"
              )}
            >
              <div className="flex items-center gap-4">
                <button className="text-soot-muted">
                  {isSelected ? <CheckSquare className="w-5 h-5 text-soot-accent" /> : <Square className="w-5 h-5 group-hover:text-white" />}
                </button>
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  item.risk === "HIGH RISK" ? "bg-soot-danger/10 text-soot-danger" : 
                  item.risk === "SUSPICIOUS" ? "bg-soot-warning/10 text-soot-warning" : 
                  "bg-emerald-500/10 text-emerald-500"
                )}>
                  {item.risk === "HIGH RISK" || item.risk === "SUSPICIOUS" ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                
                <div>
                  <h4 className="font-medium text-white">{item.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-mono text-soot-muted">
                      {item.contract.slice(0, 6)}...{item.contract.slice(-4)}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold bg-soot-bg text-soot-muted border border-soot-border">
                      {item.type}
                    </span>
                    <RiskBadge risk={item.risk} score={item.riskScore} />
                  </div>
                  {item.riskExplanation && (
                    <p className="text-xs text-soot-muted mt-2 max-w-md">
                      <span className="text-white/70 font-medium">AI Analysis:</span> {item.riskExplanation}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-soot-muted mb-1">Allowance</p>
                  <p className="font-mono text-sm text-white">{item.value}</p>
                </div>
                <button
                  onClick={(e) => handleRevoke(item, e)}
                  disabled={isRevoking}
                  className="px-3 py-1.5 bg-soot-danger/10 hover:bg-soot-danger/20 text-soot-danger border border-soot-danger/20 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isRevoking ? (
                    <>
                      <div className="w-3 h-3 border-2 border-soot-danger border-t-transparent rounded-full animate-spin" />
                      Revoking...
                    </>
                  ) : (
                    <>
                      <ShieldX className="w-4 h-4" />
                      Revoke
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="text-center py-6 text-soot-muted text-sm bg-soot-bg/50 rounded-lg border border-soot-border border-dashed">
            No {title.toLowerCase()} found.
          </div>
        )}
      </div>
    </div>
  );
}

export function ScanResults({ data, onScanRefresh }: { data: ScanData, onScanRefresh: () => void }) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanProgress, setCleanProgress] = useState<{
    step: string;
    status: 'idle' | 'loading' | 'done' | 'error';
    message: string;
  }[]>([]);
  const { address } = useWeb3ModalAccount();

  const handleCleanWallet = async () => {
    const isManualSelection = selectedIds.size > 0;

    const badNfts = isManualSelection 
      ? data.nfts.filter(n => selectedIds.has(n.id))
      : data.nfts.filter(n => n.risk === 'HIGH RISK' || n.risk === 'SUSPICIOUS');
      
    const badTokens = isManualSelection
      ? data.tokens.filter(t => selectedIds.has(t.id))
      : data.tokens.filter(t => t.risk === 'HIGH RISK' || t.risk === 'SUSPICIOUS');
      
    const badApprovals = isManualSelection
      ? data.approvals.filter(a => selectedIds.has(a.id))
      : data.approvals.filter(a => a.risk === 'HIGH RISK' || a.risk === 'SUSPICIOUS');

    if (badNfts.length === 0 && badTokens.length === 0 && badApprovals.length === 0) {
      alert(isManualSelection ? "No items selected to clean!" : "Your wallet is already clean!");
      return;
    }

    setIsCleaning(true);
    setCleanProgress([
      { step: 'nfts', status: badNfts.length > 0 ? 'loading' : 'done', message: badNfts.length > 0 ? `Sending ${badNfts.length} NFTs to Junkyard...` : 'No junk NFTs to move' },
      { step: 'tokens', status: badTokens.length > 0 ? 'idle' : 'done', message: badTokens.length > 0 ? `Hiding ${badTokens.length} spam tokens...` : 'No spam tokens to hide' },
      { step: 'approvals', status: badApprovals.length > 0 ? 'idle' : 'done', message: badApprovals.length > 0 ? `Revoking ${badApprovals.length} approvals...` : 'No malicious approvals to revoke' }
    ]);

    try {
      // 1. NFTs
      if (badNfts.length > 0) {
        await fetch('/api/junkyard/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: badNfts, sender: address })
        });
        setCleanProgress(p => p.map(x => x.step === 'nfts' ? { ...x, status: 'done', message: `✓ Sent ${badNfts.length} NFTs to Junkyard` } : x));
      }

      // 2. Tokens
      if (badTokens.length > 0) {
        setCleanProgress(p => p.map(x => x.step === 'tokens' ? { ...x, status: 'loading' } : x));
        await fetch('/api/clean/hide-tokens', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: badTokens.map(t => t.id) })
        });
        setCleanProgress(p => p.map(x => x.step === 'tokens' ? { ...x, status: 'done', message: `✓ Hidden ${badTokens.length} spam tokens` } : x));
      }

      // 3. Approvals
      if (badApprovals.length > 0) {
        setCleanProgress(p => p.map(x => x.step === 'approvals' ? { ...x, status: 'loading', message: `Please confirm ${badApprovals.length} transactions in your wallet...` } : x));
        
        if ((window as any).ethereum) {
          const provider = new BrowserProvider((window as any).ethereum);
          const signer = await provider.getSigner();
          
          for (const item of badApprovals) {
            try {
              if (item.type === "ERC20") {
                const abi = ["function approve(address spender, uint256 amount) public returns (bool)"];
                const contract = new Contract(item.tokenContract, abi, signer);
                const tx = await contract.approve(item.contract, 0);
                await tx.wait();
              } else if (item.type === "NFT") {
                const abi = ["function setApprovalForAll(address operator, bool approved) public"];
                const contract = new Contract(item.tokenContract, abi, signer);
                const tx = await contract.setApprovalForAll(item.contract, false);
                await tx.wait();
              }
            } catch (err) {
              console.error("Failed to revoke", item.name, err);
            }
          }
        }

        await fetch('/api/clean/revoke-approvals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: badApprovals.map(a => a.id) })
        });
        setCleanProgress(p => p.map(x => x.step === 'approvals' ? { ...x, status: 'done', message: `✓ Revoked ${badApprovals.length} approvals` } : x));
      }

      setTimeout(() => {
        setIsCleaning(false);
        setSelectedIds(new Set());
        onScanRefresh();
      }, 2000);

    } catch (e) {
      console.error("Cleaning failed", e);
      alert("An error occurred during cleaning.");
      setIsCleaning(false);
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = (ids: string[]) => {
    const newSelected = new Set(selectedIds);
    ids.forEach(id => newSelected.add(id));
    setSelectedIds(newSelected);
  };

  const handleDeselectAll = (ids: string[]) => {
    const newSelected = new Set(selectedIds);
    ids.forEach(id => newSelected.delete(id));
    setSelectedIds(newSelected);
  };

  const clearSelection = () => setSelectedIds(new Set());

  const handleAction = async (action: string) => {
    if (!address) {
      alert("Please connect your wallet first.");
      return;
    }

    try {
      if (action === 'junkyard') {
        const selectedNfts = data.nfts.filter(n => selectedIds.has(n.id));
        if (selectedNfts.length === 0) {
          alert("Only NFTs can be sent to the Junkyard.");
          return;
        }

        const res = await fetch('/api/junkyard/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: selectedNfts,
            sender: address
          })
        });
        
        if (res.ok) {
          alert(`Successfully sent ${selectedNfts.length} NFTs to the Junkyard.`);
          onScanRefresh();
        } else {
          alert("Failed to send items to the Junkyard.");
        }
      } else if (action === 'hide' || action === 'spam') {
        const selectedTokens = data.tokens.filter(t => selectedIds.has(t.id));
        const selectedNfts = data.nfts.filter(n => selectedIds.has(n.id));
        
        if (selectedTokens.length > 0) {
          await fetch('/api/clean/hide-tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: selectedTokens.map(t => t.id) })
          });
        }
        
        if (selectedNfts.length > 0) {
          // We can use the same hide-tokens endpoint for NFTs since it just stores IDs in hiddenTokens
          await fetch('/api/clean/hide-tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: selectedNfts.map(n => n.id) })
          });
        }
        
        if (selectedTokens.length > 0 || selectedNfts.length > 0) {
          alert(`Successfully hid ${selectedTokens.length + selectedNfts.length} items.`);
          onScanRefresh();
        } else {
          alert("No items selected to hide.");
        }
      } else if (action === 'revoke') {
        const selectedApprovals = data.approvals.filter(a => selectedIds.has(a.id));
        if (selectedApprovals.length === 0) {
          alert("No approvals selected to revoke.");
          return;
        }
        
        if ((window as any).ethereum) {
          const provider = new BrowserProvider((window as any).ethereum);
          const signer = await provider.getSigner();
          
          let revokedCount = 0;
          for (const item of selectedApprovals) {
            try {
              if (item.type === "ERC20") {
                const abi = ["function approve(address spender, uint256 amount) public returns (bool)"];
                const contract = new Contract(item.tokenContract, abi, signer);
                const tx = await contract.approve(item.contract, 0);
                await tx.wait();
              } else if (item.type === "NFT") {
                const abi = ["function setApprovalForAll(address operator, bool approved) public"];
                const contract = new Contract(item.tokenContract, abi, signer);
                const tx = await contract.setApprovalForAll(item.contract, false);
                await tx.wait();
              }
              revokedCount++;
            } catch (err) {
              console.error("Failed to revoke", item.name, err);
            }
          }
          
          if (revokedCount > 0) {
            await fetch('/api/clean/revoke-approvals', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ids: selectedApprovals.map(a => a.id) })
            });
            alert(`Successfully revoked ${revokedCount} approvals.`);
            onScanRefresh();
          }
        }
      } else {
        console.log(`Action: ${action} on items:`, Array.from(selectedIds));
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred.");
    }
    clearSelection();
  };

  return (
    <div className="space-y-2 relative pb-24">
      {/* Clean My Wallet Banner */}
      <div className="mb-8 bg-gradient-to-r from-soot-accent/20 via-soot-bg to-soot-bg border border-soot-accent/30 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-soot-accent" />
            {selectedIds.size > 0 ? "Clean Selected Items" : "Clean My Wallet"}
          </h3>
          <p className="text-sm text-soot-muted mt-1">
            {selectedIds.size > 0 
              ? `You have selected ${selectedIds.size} items to clean manually.`
              : "Automatically hide spam, revoke malicious approvals, and send junk NFTs to the Junkyard."}
          </p>
        </div>
        <button
          onClick={handleCleanWallet}
          disabled={isCleaning}
          className="whitespace-nowrap bg-soot-accent hover:bg-soot-accent/90 text-black font-semibold px-6 py-3 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isCleaning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {isCleaning ? "Cleaning..." : selectedIds.size > 0 ? `Clean ${selectedIds.size} Selected` : "Clean All High Risk"}
        </button>
      </div>

      {isCleaning && (
        <div className="mb-8 bg-soot-card border border-soot-border rounded-xl p-6 space-y-4">
          <h4 className="text-white font-medium mb-2">Cleaning Progress</h4>
          <div className="space-y-3">
            {cleanProgress.map((p, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                {p.status === 'loading' && <Loader2 className="w-4 h-4 text-soot-accent animate-spin" />}
                {p.status === 'done' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                {p.status === 'idle' && <div className="w-4 h-4 rounded-full border border-soot-muted" />}
                <span className={p.status === 'done' ? 'text-emerald-500' : 'text-soot-muted'}>{p.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <NftGridSection items={data.nfts} selectedIds={selectedIds} toggleSelect={toggleSelect} onSelectAll={handleSelectAll} onDeselectAll={handleDeselectAll} />
      <ResultSection title="Tokens" icon={Coins} items={data.tokens} valueLabel="Balance" selectedIds={selectedIds} toggleSelect={toggleSelect} onSelectAll={handleSelectAll} onDeselectAll={handleDeselectAll} />
      <ApprovalSection title="Approvals" icon={FileSignature} items={data.approvals} selectedIds={selectedIds} toggleSelect={toggleSelect} onSelectAll={handleSelectAll} onDeselectAll={handleDeselectAll} />
      
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-soot-card border border-soot-border shadow-2xl rounded-2xl p-4 flex items-center gap-4 z-50 animate-in slide-in-from-bottom-10">
          <div className="px-4 border-r border-soot-border">
            <span className="text-white font-medium">{selectedIds.size}</span>
            <span className="text-soot-muted text-sm ml-2">selected</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => handleAction('hide')}
              className="flex items-center gap-2 px-4 py-2 hover:bg-soot-bg rounded-lg text-sm font-medium text-white transition-colors"
            >
              <EyeOff className="w-4 h-4" />
              Hide
            </button>
            <button 
              onClick={() => handleAction('spam')}
              className="flex items-center gap-2 px-4 py-2 hover:bg-soot-warning/10 text-soot-warning rounded-lg text-sm font-medium transition-colors"
            >
              <Flag className="w-4 h-4" />
              Mark Spam
            </button>
            <button 
              onClick={() => handleAction('junkyard')}
              className="flex items-center gap-2 px-4 py-2 hover:bg-soot-danger/10 text-soot-danger rounded-lg text-sm font-medium transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Send to Junkyard
            </button>
            <button 
              onClick={() => handleAction('revoke')}
              className="flex items-center gap-2 px-4 py-2 bg-soot-danger text-white hover:bg-soot-danger/90 rounded-lg text-sm font-medium transition-colors"
            >
              <ShieldX className="w-4 h-4" />
              Revoke Approval
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
