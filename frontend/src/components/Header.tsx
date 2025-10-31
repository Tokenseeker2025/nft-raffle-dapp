import React from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Gift } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-black/20 backdrop-blur-sm border-b border-white/10">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Gift className="w-8 h-8 text-purple-400" />
          <h1 className="text-2xl font-bold text-white">NFT Raffle</h1>
        </div>
        <nav className="flex items-center space-x-6">
          <a href="/" className="text-white hover:text-purple-300 transition-colors">
            Home
          </a>
          <a href="/create" className="text-white hover:text-purple-300 transition-colors">
            Create Raffle
          </a>
          <WalletMultiButton />
        </nav>
      </div>
    </header>
  );
};

export default Header;