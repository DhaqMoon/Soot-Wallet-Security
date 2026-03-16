import { Shield, Wallet } from "lucide-react";
import { useWeb3Modal, useWeb3ModalAccount } from '@web3modal/ethers/react';

export function Header() {
  const { open } = useWeb3Modal();
  const { address, isConnected } = useWeb3ModalAccount();

  return (
    <header className="border-b border-soot-border bg-soot-bg/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-soot-accent" />
          <span className="font-mono font-bold text-xl tracking-wider text-white">SOOT</span>
        </div>
        
        <div className="flex items-center gap-4">
          {isConnected && address ? (
            <button 
              onClick={() => open()}
              className="flex items-center gap-3 bg-soot-card border border-soot-border hover:border-soot-muted transition-colors rounded-full px-4 py-1.5 cursor-pointer"
            >
              <div className="w-2 h-2 rounded-full bg-soot-accent animate-pulse" />
              <span className="font-mono text-sm text-soot-text">
                {address.slice(0, 6)}...{address.slice(-4)}
              </span>
            </button>
          ) : (
            <button 
              onClick={() => open()}
              className="flex items-center gap-2 bg-white text-black hover:bg-gray-200 transition-colors px-4 py-2 rounded-md font-medium text-sm"
            >
              <Wallet className="w-4 h-4" />
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
