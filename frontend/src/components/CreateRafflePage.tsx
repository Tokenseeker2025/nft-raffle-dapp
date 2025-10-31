import React, { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletNotConnectedError } from '@solana/wallet-adapter-base';
import { Upload, Calendar, Gift } from 'lucide-react';

const CreateRafflePage: React.FC = () => {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [nftMint, setNftMint] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateRaffle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey) throw new WalletNotConnectedError();

    setLoading(true);
    try {
      // Here you would implement the actual create_raffle instruction
      console.log('Creating raffle with:', { nftMint, endDate, endTime });
      
      // Mock success
      alert('Raffle created successfully! (Mock implementation)');
      setNftMint('');
      setEndDate('');
      setEndTime('');
    } catch (error) {
      console.error('Error creating raffle:', error);
      alert('Error creating raffle');
    } finally {
      setLoading(false);
    }
  };

  if (!publicKey) {
    return (
      <div className="text-center py-20">
        <Gift className="w-24 h-24 text-gray-400 mx-auto mb-6" />
        <h2 className="text-3xl text-white mb-4">Connect Your Wallet</h2>
        <p className="text-gray-300 mb-8">
          You need to connect your wallet to create a raffle
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">
          🎫 Create NFT Raffle
        </h1>
        <p className="text-xl text-purple-200">
          Create a transparent, on-chain raffle for your NFT
        </p>
      </div>

      <div className="raffle-card p-8">
        <form onSubmit={handleCreateRaffle} className="space-y-6">
          <div>
            <label className="block text-white text-sm font-bold mb-2">
              NFT Mint Address
            </label>
            <div className="relative">
              <Upload className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={nftMint}
                onChange={(e) => setNftMint(e.target.value)}
                placeholder="Enter the mint address of your NFT"
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 transition-colors"
                required
              />
            </div>
            <p className="text-gray-400 text-sm mt-2">
              This NFT will be held in escrow until the raffle ends
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white text-sm font-bold mb-2">
                End Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-white text-sm font-bold mb-2">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
                required
              />
            </div>
          </div>

          <div className="bg-blue-500/20 border border-blue-400/30 rounded-lg p-4">
            <h3 className="text-blue-300 font-semibold mb-2">How it works:</h3>
            <ul className="text-blue-200 text-sm space-y-1">
              <li>• Your NFT will be transferred to a secure escrow account</li>
              <li>• Participants can enter the raffle for free</li>
              <li>• After the end time, anyone can trigger winner selection</li>
              <li>• The winner is chosen randomly using on-chain data</li>
              <li>• The NFT is automatically transferred to the winner</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-4 px-6 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
          >
            {loading ? 'Creating Raffle...' : 'Create Raffle'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRafflePage;