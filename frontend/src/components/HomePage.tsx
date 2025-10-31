import React, { useState, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { Clock, Users, Trophy } from 'lucide-react';

interface Raffle {
  id: string;
  authority: string;
  prizeMint: string;
  endTimestamp: number;
  participants: string[];
  isFinalized: boolean;
  winner?: string;
}

const HomePage: React.FC = () => {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [raffles, setRaffles] = useState<Raffle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, this would fetch active raffles from the program
    // For now, we'll use mock data
    const mockRaffles: Raffle[] = [
      {
        id: "1",
        authority: "Auth1",
        prizeMint: "Prize1",
        endTimestamp: Date.now() + 3600000, // 1 hour from now
        participants: ["User1", "User2", "User3"],
        isFinalized: false,
      },
      {
        id: "2", 
        authority: "Auth2",
        prizeMint: "Prize2",
        endTimestamp: Date.now() + 7200000, // 2 hours from now
        participants: ["User1", "User4"],
        isFinalized: false,
      },
    ];
    
    setRaffles(mockRaffles);
    setLoading(false);
  }, [connection]);

  const formatTimeRemaining = (endTimestamp: number) => {
    const now = Date.now();
    const remaining = endTimestamp - now;
    
    if (remaining <= 0) return 'Ended';
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-400 mx-auto"></div>
        <p className="text-white mt-4">Loading raffles...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-4">
          🎫 Active NFT Raffles
        </h1>
        <p className="text-xl text-purple-200">
          Enter transparent, on-chain raffles for amazing NFT prizes
        </p>
      </div>

      {raffles.length === 0 ? (
        <div className="text-center py-20">
          <Trophy className="w-24 h-24 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl text-white mb-4">No Active Raffles</h2>
          <p className="text-gray-300 mb-8">Be the first to create an NFT raffle!</p>
          <a
            href="/create"
            className="inline-block bg-gradient-to-r from-purple-500 to-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all transform hover:scale-105"
          >
            Create Raffle
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {raffles.map((raffle) => (
            <div key={raffle.id} className="raffle-card p-6">
              <div className="mb-4">
                <div className="w-full h-48 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center mb-4">
                  <Trophy className="w-16 h-16 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  NFT Prize #{raffle.id}
                </h3>
                <p className="text-gray-300 text-sm">
                  Mint: {raffle.prizeMint.substring(0, 8)}...
                </p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center text-gray-300">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{formatTimeRemaining(raffle.endTimestamp)}</span>
                </div>
                <div className="flex items-center text-gray-300">
                  <Users className="w-4 h-4 mr-2" />
                  <span>{raffle.participants.length} entries</span>
                </div>
              </div>

              <a
                href={`/raffle/${raffle.id}`}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-4 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all transform hover:scale-105 block text-center"
              >
                Enter Raffle
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;