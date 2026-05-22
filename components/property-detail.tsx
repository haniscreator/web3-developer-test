'use client'

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Image from 'next/image'
import { FractionalOwnershipSlider } from '@/components/fractional-ownership-slider'
import { ChevronLeft, Loader2, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { properties } from '@/lib/properties-data'
import type { Property } from '@/lib/properties-data'
import { useWeb3 } from '@/lib/web3-context'

interface PropertyDetailProps {
  id: string
}

export function PropertyDetail({ id }: PropertyDetailProps) {
  const router = useRouter()
  const propertyId = parseInt(id)
  const property = properties.find((p: Property) => p.id === propertyId)

  const {
    isConnected,
    chainId,
    connectWallet,
    switchToSepolia,
    sendInvestmentTransaction,
    isConnecting
  } = useWeb3()

  const [tokens, setTokens] = useState(1)
  const [txStatus, setTxStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
  const [txHash, setTxHash] = useState<string | null>(null)
  const [txError, setTxError] = useState<string | null>(null)

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-gray-100 p-8">
        <h1 className="text-2xl font-bold text-white">Property not found</h1>
      </div>
    )
  }

  // Each token is $100. ETH is $2000. So mathematically, 1 token = 0.05 ETH.
  // For testnet convenience, we scale down the actual transaction value to 0.0001 ETH per token
  // so the user can easily test the transaction without running out of faucet funds.
  const ethValuePerToken = 0.0001
  const totalEthAmount = (tokens * ethValuePerToken).toFixed(4)

  const handleInvest = async () => {
    if (!isConnected) {
      await connectWallet()
      return
    }

    if (chainId?.toLowerCase() !== '0xaa36a7') {
      await switchToSepolia()
      return
    }

    setTxStatus('pending')
    setTxError(null)
    setTxHash(null)

    try {
      const hash = await sendInvestmentTransaction(totalEthAmount)
      setTxHash(hash)
      setTxStatus('success')
    } catch (err: unknown) {
      console.error(err)
      const errObj = err as { message?: string }
      setTxError(errObj.message || 'Transaction was rejected or failed.')
      setTxStatus('error')
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button 
          onClick={() => router.back()}
          className="inline-flex items-center text-[#3B82F6] hover:text-[#2563EB] mb-6 transition-colors"
        >
          <ChevronLeft className="h-5 w-5 mr-1" />
          Back to Properties
        </button>
        
        <Card className="overflow-hidden bg-gray-700/50 border-gray-600">
          <div className="relative h-96">
            <Image
              src={property.image}
              alt={property.title}
              fill
              className="object-cover"
              priority
            />
          </div>
          <CardContent className="p-6">
            <h1 className="text-3xl font-bold text-white mb-2">{property.title}</h1>
            <p className="text-xl text-gray-300 mb-4">{property.location}</p>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-800/50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-300">Price</h3>
                <p className="text-2xl font-bold text-[#3B82F6]">${property.price.toLocaleString()}</p>
              </div>
              <div className="bg-gray-800/50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-300">Expected ROI</h3>
                <p className="text-2xl font-bold text-[#10B981]">{property.roi}%</p>
              </div>
            </div>

            <div className="mb-6">
              <FractionalOwnershipSlider
                tokenPrice={100}
                totalTokens={property.price / 100}
                cryptoSymbol="ETH"
                cryptoPrice={2000}
                onTokensChange={setTokens}
              />
            </div>

            {/* Transaction feedback messages */}
            {txStatus === 'pending' && (
              <div className="mb-6 bg-blue-500/10 border border-blue-500/20 text-blue-300 p-4 rounded-lg flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-blue-400 shrink-0" />
                <div>
                  <p className="font-semibold">Transaction Initiated</p>
                  <p className="text-sm text-blue-400/80">Please approve the transfer in MetaMask and wait for confirmation.</p>
                </div>
              </div>
            )}

            {txStatus === 'success' && txHash && (
              <div className="mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-4 rounded-lg space-y-2">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-semibold">Investment Successful!</p>
                    <p className="text-sm text-emerald-400/80">You have successfully purchased {tokens} fractional tokens ({totalEthAmount} Sepolia ETH).</p>
                  </div>
                </div>
                <a
                  href={`https://sepolia.etherscan.io/tx/${txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4 pl-8"
                >
                  View transaction on Sepolia Etherscan
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {txStatus === 'error' && (
              <div className="mb-6 bg-rose-500/10 border border-rose-500/20 text-rose-300 p-4 rounded-lg flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
                <div>
                  <p className="font-semibold">Transaction Failed</p>
                  <p className="text-sm text-rose-400/80">{txError}</p>
                </div>
              </div>
            )}

            {/* CTA Button based on wallet state */}
            {!isConnected ? (
              <Button 
                onClick={handleInvest}
                disabled={isConnecting}
                className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg transition-colors flex items-center justify-center gap-2"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  'Connect Wallet to Invest'
                )}
              </Button>
            ) : chainId?.toLowerCase() !== '0xaa36a7' ? (
              <Button 
                onClick={handleInvest}
                className="w-full mt-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-6 text-lg transition-colors"
              >
                Switch to Sepolia Network
              </Button>
            ) : (
              <Button 
                onClick={handleInvest}
                disabled={txStatus === 'pending'}
                className="w-full mt-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold py-6 text-lg transition-colors"
              >
                {txStatus === 'pending' ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Confirming Transaction ({totalEthAmount} ETH)...
                  </span>
                ) : (
                  `Invest Now (${totalEthAmount} ETH)`
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 