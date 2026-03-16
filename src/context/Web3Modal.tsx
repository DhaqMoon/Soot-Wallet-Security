import { ReactNode } from 'react';
import { createWeb3Modal, defaultConfig } from '@web3modal/ethers/react'

// 1. Get projectId
// Fallback to a public demo ID if none provided so the app doesn't crash in preview
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'b56e46b5cca181547ec1050b70a1e628';

// 2. Set chains
const base = {
  chainId: 8453,
  name: 'Base',
  currency: 'ETH',
  explorerUrl: 'https://basescan.org',
  rpcUrl: 'https://mainnet.base.org'
}

const mainnet = {
  chainId: 1,
  name: 'Ethereum',
  currency: 'ETH',
  explorerUrl: 'https://etherscan.io',
  rpcUrl: 'https://cloudflare-eth.com'
}

// 3. Create a metadata object
const metadata = {
  name: 'SOOT',
  description: 'AI crypto wallet cleaner',
  url: 'https://soot.app', // origin must match your domain & subdomain
  icons: ['https://avatars.githubusercontent.com/u/37784886']
}

// 4. Create Ethers config
const ethersConfig = defaultConfig({
  /*Required*/
  metadata,
  /*Optional*/
  enableEIP6963: true, // true by default
  enableInjected: true, // true by default
  enableCoinbase: true, // true by default
  defaultChainId: 8453 // Base
})

// 5. Create a Web3Modal instance
createWeb3Modal({
  ethersConfig,
  chains: [base, mainnet],
  projectId,
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#00FF41',
    '--w3m-color-mix': '#0A0A0A',
    '--w3m-color-mix-strength': 40,
    '--w3m-border-radius-master': '8px'
  }
})

export function Web3ModalProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
