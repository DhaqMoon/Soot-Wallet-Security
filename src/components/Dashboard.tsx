import { useState } from "react";
import { useWeb3ModalAccount, useWeb3Modal } from '@web3modal/ethers/react';
import { Header } from "./Header";
import { RiskScore } from "./RiskScore";
import { ScanResults } from "./ScanResults";
import { Junkyard } from "./Junkyard";
import { Analytics } from "./Analytics";
import { Wallet, ShieldAlert, Activity, Shield, Trash2, BarChart3 } from "lucide-react";
import { cn } from "../lib/utils";

export function Dashboard() {
  const { address, isConnected } = useWeb3ModalAccount();
  const { open } = useWeb3Modal();
  
  const [activeTab, setActiveTab] = useState<'scanner' | 'junkyard' | 'analytics'>('scanner');
  const [isScanning, setIsScanning] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [scanData, setScanData] = useState<{nfts: any[], tokens: any[], approvals: any[]} | null>(null);

  const startScan = async () => {
    if (!isConnected || !address) return;
    
    setIsScanning(true);
    setScore(null);
    setScanData(null);
    
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address })
      });
      
      const data = await response.json();
      
      setTimeout(() => {
        setScore(data.riskScore);
        setScanData({
          nfts: data.nfts || [],
          tokens: data.tokens || [],
          approvals: data.approvals || []
        });
        setIsScanning(false);
      }, 2000);
      
    } catch (error) {
      console.error("Scan failed", error);
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-soot-bg text-soot-text font-sans selection:bg-soot-accent/30 selection:text-soot-accent">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
              Wallet Antivirus.
            </h1>
            <p className="text-xl text-soot-muted max-w-2xl">
              Detect and neutralize spam NFTs, scam tokens, and malicious contract approvals before they drain your assets.
            </p>
          </div>

          {/* Wallet Panel */}
          <div className="bg-soot-card border border-soot-border rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-soot-muted" />
              Wallet Status
            </h2>
            
            {isConnected && address ? (
              <div className="space-y-6">
                <div className="bg-soot-bg border border-soot-border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-soot-muted mb-1">Connected Address</p>
                    <p className="font-mono text-white">{address.slice(0, 8)}...{address.slice(-6)}</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-soot-accent/10 text-soot-accent rounded-full text-sm font-medium">
                    <div className="w-2 h-2 rounded-full bg-soot-accent animate-pulse" />
                    Active
                  </div>
                </div>
                
                <button 
                  onClick={startScan}
                  disabled={isScanning}
                  className="w-full bg-soot-accent hover:bg-soot-accent/90 text-black font-semibold px-8 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isScanning ? (
                    <>
                      <Activity className="w-5 h-5 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-5 h-5" />
                      Scan Wallet
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-soot-muted mb-6">Connect your wallet to scan for vulnerabilities and malicious contracts.</p>
                <button 
                  onClick={() => open()}
                  className="w-full bg-white text-black hover:bg-gray-200 transition-colors px-4 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                >
                  <Wallet className="w-5 h-5" />
                  Connect Wallet
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4 mb-8 border-b border-soot-border overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('scanner')}
            className={cn(
              "flex items-center gap-2 px-4 py-3 font-medium transition-colors relative whitespace-nowrap",
              activeTab === 'scanner' ? "text-white" : "text-soot-muted hover:text-white"
            )}
          >
            <Shield className="w-5 h-5" />
            Scanner
            {activeTab === 'scanner' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-soot-accent" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('junkyard')}
            className={cn(
              "flex items-center gap-2 px-4 py-3 font-medium transition-colors relative whitespace-nowrap",
              activeTab === 'junkyard' ? "text-white" : "text-soot-muted hover:text-white"
            )}
          >
            <Trash2 className="w-5 h-5" />
            Junkyard
            {activeTab === 'junkyard' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-soot-accent" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={cn(
              "flex items-center gap-2 px-4 py-3 font-medium transition-colors relative whitespace-nowrap",
              activeTab === 'analytics' ? "text-white" : "text-soot-muted hover:text-white"
            )}
          >
            <BarChart3 className="w-5 h-5" />
            Analytics
            {activeTab === 'analytics' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-soot-accent" />
            )}
          </button>
        </div>

        {activeTab === 'scanner' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <RiskScore score={score} isScanning={isScanning} />
            </div>
            
            <div className="lg:col-span-2">
              {score !== null && !isScanning && scanData && (
                <ScanResults data={scanData} onScanRefresh={startScan} />
              )}
              
              {score === null && !isScanning && (
                <div className="bg-soot-card/50 border border-soot-border border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
                  <div className="w-16 h-16 rounded-full bg-soot-border/50 flex items-center justify-center mb-4">
                    <span className="font-mono text-soot-muted text-2xl">?</span>
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2">Awaiting Scan</h3>
                  <p className="text-soot-muted max-w-md">
                    Initiate a scan to analyze your wallet's exposure to malicious contracts, spam tokens, and dangerous approvals.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'junkyard' ? (
          <Junkyard />
        ) : (
          <Analytics />
        )}
      </main>
    </div>
  );
}
