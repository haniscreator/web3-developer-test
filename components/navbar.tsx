'use client'

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import Link from 'next/link'
import { SignInModal } from './auth/sign-in-modal'
import { usePathname } from 'next/navigation'
import { Menu, X, Wallet } from 'lucide-react'
import { useWeb3 } from '@/lib/web3-context'

export function Navbar() {
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const { 
    walletAddress, 
    chainId, 
    balance, 
    isConnected, 
    connectWallet, 
    disconnectWallet 
  } = useWeb3()

  const isActive = (path: string) => pathname === path

  return (
    <nav className="bg-white/5 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-white text-xl font-bold">
              BlockEstate
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              href="/properties" 
              className={`text-gray-200 hover:text-white font-medium transition-colors ${isActive('/properties') ? 'text-white' : ''}`}
            >
              Properties
            </Link>
            <Link 
              href="/how-it-works" 
              className={`text-gray-200 hover:text-white font-medium transition-colors ${isActive('/how-it-works') ? 'text-white' : ''}`}
            >
              How it Works
            </Link>
            <Link 
              href="/about" 
              className={`text-gray-200 hover:text-white font-medium transition-colors ${isActive('/about') ? 'text-white' : ''}`}
            >
              About
            </Link>

            {isConnected && walletAddress ? (
              <div className="flex items-center space-x-3">
                <div className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  chainId?.toLowerCase() === '0xaa36a7'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    chainId?.toLowerCase() === '0xaa36a7' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`} />
                  {chainId?.toLowerCase() === '0xaa36a7' ? 'Sepolia' : 'Wrong Network'}
                </div>
                {balance !== null && (
                  <span className="text-gray-300 text-sm font-medium">{balance} ETH</span>
                )}
                <span className="text-gray-100 text-sm bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg font-mono">
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
                <Button 
                  variant="ghost" 
                  className="text-gray-400 hover:text-white hover:bg-white/5 font-medium px-3 h-9"
                  onClick={disconnectWallet}
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Button 
                  variant="ghost" 
                  className="text-gray-300 hover:text-white font-medium"
                  onClick={() => setIsSignInOpen(true)}
                >
                  Sign In
                </Button>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 h-9 flex items-center gap-2"
                  onClick={connectWallet}
                >
                  <Wallet className="h-4 w-4" />
                  Connect Wallet
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-200 hover:text-white p-2"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-gray-800/95 backdrop-blur-lg border-b border-white/10">
          <div className="px-4 pt-2 pb-4 space-y-3">
            <Link 
              href="/properties" 
              className={`block text-gray-200 hover:text-white font-medium transition-colors py-2 ${isActive('/properties') ? 'text-white' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Properties
            </Link>
            <Link 
              href="/how-it-works" 
              className={`block text-gray-200 hover:text-white font-medium transition-colors py-2 ${isActive('/how-it-works') ? 'text-white' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              How it Works
            </Link>
            <Link 
              href="/about" 
              className={`block text-gray-200 hover:text-white font-medium transition-colors py-2 ${isActive('/about') ? 'text-white' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              About
            </Link>
            
            {isConnected && walletAddress ? (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-gray-400 font-medium">Network</span>
                  <span className={`font-semibold ${chainId?.toLowerCase() === '0xaa36a7' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {chainId?.toLowerCase() === '0xaa36a7' ? 'Sepolia' : 'Wrong Network'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-gray-400 font-medium">Balance</span>
                  <span className="text-gray-200 font-medium">{balance} ETH</span>
                </div>
                <div className="flex items-center justify-between text-sm px-2 font-mono">
                  <span className="text-gray-400 font-medium">Address</span>
                  <span className="text-gray-200">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-medium mt-2"
                  onClick={() => {
                    disconnectWallet()
                    setIsMobileMenuOpen(false)
                  }}
                >
                  Disconnect Wallet
                </Button>
              </div>
            ) : (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full bg-white/10 border-white/20 hover:bg-white/20 text-white font-medium"
                  onClick={() => {
                    setIsSignInOpen(true)
                    setIsMobileMenuOpen(false)
                  }}
                >
                  Sign In
                </Button>
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center justify-center gap-2"
                  onClick={() => {
                    connectWallet()
                    setIsMobileMenuOpen(false)
                  }}
                >
                  <Wallet className="h-4 w-4" />
                  Connect Wallet
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <SignInModal 
        isOpen={isSignInOpen} 
        onClose={() => setIsSignInOpen(false)} 
      />
    </nav>
  )
} 