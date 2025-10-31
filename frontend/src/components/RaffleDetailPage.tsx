import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { Clock, Users, Trophy, CheckCircle, AlertCircle } from 'lucide-react';

interface RaffleDetail {
  id: string;
  authority: string;
  prizeMint: string;
  endTimestamp: number;
  participants: string[];
  isFinalized: boolean;
  winner?: string;
  createdAt: number;
}

const RaffleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const [raffle, setRaffle] = useState<RaffleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    // Mock raffle data - in real app, fetch from program account
    const mockRaffle: RaffleDetail = {
      id: id || '1',
      authority: 'Auth1...',
      prizeMint: 'Prize1...',
      endTimestamp: Date.now() + 3600000,
      participants: ['User1...', 'User2...', 'User3...'],
      isFinalized: false,
      createdAt: Date.now() - 86400000,
    };
    
    setRaffle(mockRaffle);
    setLoading(false);
  }, [id]);

  const handleEnterRaffle = async () => {
    if (!publicKey || !raffle) return;
    
    setEntering(true);
    try {
      // Here you would call the enter_raffle instruction
      console.log('Entering raffle:', raffle.id);
      
      // Mock success
      setRaffle(prev => prev ? {
        ...prev,
        participants: [...prev.participants, publicKey.toString()]
      } : null);
      
      alert('Successfully entered raffle!');
    } catch (error) {
      console.error('Error entering raffle:', error);
      alert('Error entering raffle');
    } finally {
      setEntering(false);
    }
  };

  const formatTimeRemaining = (endTimestamp: number) => {
    const now = Date.now();
    const remaining = endTimestamp - now;
    
    if (remaining <= 0) return 'Ended';
    
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    return `${hours}h ${minutes}m`;
  };

  const isUserParticipant = () => {
    return publicKey && raffle?.participants.includes(publicKey.toString());
  };

  const canEnter = () => {
    if (!publicKey || !raffle) return false;
    if (raffle.isFinalized) return false;
    if (Date.now() >= raffle.endTimestamp) return false;
    if (isUserParticipant()) return false;
    return true;
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-400 mx-auto"></div>
        <p className="text-white mt-4">Loading raffle...</p>
      </div>
    );
  }

  if (!raffle) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-24 h-24 text-red-400 mx-auto mb-6" />
        <h2 className="text-3xl text-white mb-4">Raffle Not Found</h2>
        <p className="text-gray-300">The raffle you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Prize Section */}
        <div className="raffle-card p-8">
          <div className="text-center mb-6">
            <div className="w-full h-64 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center mb-6">
              <Trophy className="w-24 h-24 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              NFT Prize #{raffle.id}
            </h1>
            <p className="text-gray-300">
              Mint: {raffle.prizeMint}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Created by:</span>
              <span className="text-white font-mono text-sm">
                {raffle.authority}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Prize Mint:</span>
              <span className="text-white font-mono text-sm">
                {raffle.prizeMint}
              </span>
            </div>
          </div>
        </div>

        {/* Raffle Info Section */}
        <div className="space-y-6">
          <div className="raffle-card p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Raffle Status</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-blue-400 mr-3" />
                  <span className="text-gray-300">Time Remaining:</span>
                </div>
                <span className="text-white font-bold">
                  {formatTimeRemaining(raffle.endTimestamp)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">Total Entries:</span>
                </div>
                <span className="text-white font-bold">
                  {raffle.participants.length}
                </span>
              </div>

              {raffle.isFinalized && raffle.winner && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Trophy className="w-5 h-5 text-yellow-400 mr-3" />
                    <span className="text-gray-300">Winner:</span>
                  </div>
                  <span className="text-yellow-400 font-mono text-sm">
                    {raffle.winner}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Entry Section */}
          <div className="raffle-card p-6">
            <h3 className="text-xl font-bold text-white mb-4">Enter Raffle</h3>
            
            {!publicKey ? (
              <div className="text-center py-6">
                <p className="text-gray-300 mb-4">Connect your wallet to enter</p>
              </div>
            ) : isUserParticipant() ? (
              <div className="text-center py-6">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                <p className="text-green-400 font-semibold">You're already entered!</p>
                <p className="text-gray-300 text-sm mt-2">
                  Good luck! Winner will be announced after the raffle ends.
                </p>
              </div>
            ) : raffle.isFinalized ? (
              <div className="text-center py-6">
                <p className="text-yellow-400 font-semibold">Raffle has ended</p>
                {raffle.winner && (
                  <p className="text-gray-300 text-sm mt-2">
                    Winner: {raffle.winner}
                  </p>
                )}
              </div>
            ) : Date.now() >= raffle.endTimestamp ? (
              <div className="text-center py-6">
                <p className="text-orange-400 font-semibold">Entry period has ended</p>
                <p className="text-gray-300 text-sm mt-2">
                  Waiting for winner selection...
                </p>
              </div>
            ) : (
              <div>
                <div className="bg-green-500/20 border border-green-400/30 rounded-lg p-4 mb-4">
                  <p className="text-green-300 text-sm">
                    ✓ Free to enter • ✓ Provably fair • ✓ Automatic payout
                  </p>
                </div>
                <button
                  onClick={handleEnterRaffle}
                  disabled={entering || !canEnter()}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-4 px-6 rounded-lg font-semibold hover:from-green-600 hover:to-blue-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
                >
                  {entering ? 'Entering...' : 'Enter Raffle'}
                </button>
              </div>
            )}
          </div>

          {/* Participants List */}
          {raffle.participants.length > 0 && (
            <div className="raffle-card p-6">
              <h3 className="text-xl font-bold text-white mb-4">
                Participants ({raffle.participants.length})
              </h3>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {raffle.participants.map((participant, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded">
                    <span className="text-gray-300 font-mono text-sm">
                      {participant}
                    </span>
                    {participant === publicKey?.toString() && (
                      <span className="text-green-400 text-xs font-semibold">You</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RaffleDetailPage;