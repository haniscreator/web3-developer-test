'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

interface Web3ContextType {
  walletAddress: string | null
  chainId: string | null
  networkName: string | null
  balance: string | null
  isConnected: boolean
  isMetaMaskInstalled: boolean
  isConnecting: boolean
  error: string | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  sendInvestmentTransaction: (amountEth: string) => Promise<string>
  switchToSepolia: () => Promise<boolean>
}

interface EthereumProvider {
  request: (args: { method: string; params?: unknown }) => Promise<unknown>
  on: (event: string, callback: (arg: unknown) => void) => void
  removeListener: (event: string, callback: (arg: unknown) => void) => void
  isMetaMask?: boolean
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

// Helper to convert ETH string to Wei hex representation securely
function toWeiHex(ethAmount: string): string {
  const parts = ethAmount.split('.')
  const whole = parts[0] || '0'
  let fraction = parts[1] || ''
  fraction = fraction.slice(0, 18).padEnd(18, '0')
  const weiString = whole === '0' 
    ? (fraction.replace(/^0+/, '') || '0') 
    : (whole + fraction)
  return '0x' + BigInt(weiString).toString(16)
}

// Map chain IDs to human-readable names
function getChainName(chainIdHex: string | null): string {
  if (!chainIdHex) return 'Disconnected'
  switch (chainIdHex.toLowerCase()) {
    case '0x1': return 'Ethereum Mainnet'
    case '0x5': return 'Goerli Testnet'
    case '0xaa36a7': return 'Sepolia Testnet'
    case '0x89': return 'Polygon Mainnet'
    case '0x13881': return 'Polygon Mumbai'
    case '0x539': return 'Localhost 8545'
    case '0x7a69': return 'Localhost (Anvil)'
    default: return 'Unknown Network'
  }
}

// Type-safe helper to retrieve window.ethereum
function getEthereumProvider(): EthereumProvider | undefined {
  if (typeof window === 'undefined') return undefined
  const win = window as unknown as { ethereum?: EthereumProvider }
  return win.ethereum
}

// Helper to retrieve chain ID with fallback support
async function getChainIdFromProvider(provider: EthereumProvider): Promise<string | null> {
  try {
    const chain = await provider.request({ method: 'eth_chainId' })
    if (typeof chain === 'string') {
      return chain
    }
  } catch (err) {
    console.warn('eth_chainId request not supported or failed, using fallback:', err)
  }

  const legacyProvider = provider as unknown as { chainId?: string; networkVersion?: string }
  const chain = legacyProvider.chainId || legacyProvider.networkVersion
  if (chain) {
    return chain.startsWith('0x') ? chain : '0x' + parseInt(chain).toString(16)
  }
  return null
}

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [chainId, setChainId] = useState<string | null>(null)
  const [networkName, setNetworkName] = useState<string | null>(null)
  const [balance, setBalance] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const walletAddressRef = React.useRef<string | null>(null)

  // Synchronize walletAddress state with ref to avoid listener registration churn
  useEffect(() => {
    walletAddressRef.current = walletAddress
  }, [walletAddress])

  const ethereum = getEthereumProvider()
  const isMetaMaskInstalled = !!ethereum?.isMetaMask

  const updateBalance = useCallback(async (address: string) => {
    const provider = getEthereumProvider()
    if (!provider) return
    try {
      const rawBalance = await provider.request({
        method: 'eth_getBalance',
        params: [address, 'latest'],
      })
      const balanceInWei = BigInt(rawBalance as string)
      const balanceInEth = Number(balanceInWei) / 1e18
      setBalance(balanceInEth.toFixed(4))
    } catch (err) {
      console.error('Error fetching balance:', err)
    }
  }, [])

  const handleAccountsChanged = useCallback((accounts: string[]) => {
    if (accounts.length === 0) {
      // User disconnected or locked MetaMask
      setWalletAddress(null)
      setBalance(null)
      setError(null)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('web3_connected')
      }
    } else {
      // Validate address format to prevent XSS / malicious input injection
      const address = accounts[0]
      const addressRegex = /^0x[a-fA-F0-9]{40}$/
      if (addressRegex.test(address)) {
        setWalletAddress(address)
        setError(null)
        updateBalance(address)
        if (typeof window !== 'undefined') {
          localStorage.setItem('web3_connected', 'true')
        }
      } else {
        console.error('Invalid wallet address detected')
        setError('Detected invalid address format from provider.')
        setWalletAddress(null)
        setBalance(null)
      }
    }
  }, [updateBalance])

  const handleChainChanged = useCallback((chainIdHex: string) => {
    const formattedChain = chainIdHex.startsWith('0x') 
      ? chainIdHex 
      : '0x' + parseInt(chainIdHex).toString(16)
      
    setChainId(formattedChain)
    setNetworkName(getChainName(formattedChain))
    
    const currentAddress = walletAddressRef.current
    if (currentAddress) {
      updateBalance(currentAddress)
    }
  }, [updateBalance])

  // Initialize and check auto-connection
  useEffect(() => {
    const provider = getEthereumProvider()
    if (provider) {
      // Detect initial chain
      getChainIdFromProvider(provider)
        .then((chain) => {
          if (chain) {
            setChainId(chain)
            setNetworkName(getChainName(chain))
          }
        })

      // Detect auto-connected accounts only if previously connected
      const wasConnected = typeof window !== 'undefined' && localStorage.getItem('web3_connected') === 'true'
      if (wasConnected) {
        provider.request({ method: 'eth_accounts' })
          .then((accounts) => {
            if (Array.isArray(accounts) && accounts.length > 0) {
              handleAccountsChanged(accounts as string[])
            }
          })
          .catch((err) => {
            // Fallback to legacy selectedAddress property
            const legacyProvider = provider as unknown as { selectedAddress?: string }
            if (legacyProvider.selectedAddress) {
              handleAccountsChanged([legacyProvider.selectedAddress])
            } else {
              console.warn('eth_accounts not supported by provider:', err)
            }
          })
      }

      // Setup listeners
      const onAccounts = (accounts: unknown) => {
        if (Array.isArray(accounts)) {
          handleAccountsChanged(accounts as string[])
        }
      }

      const onChain = (chain: unknown) => {
        if (typeof chain === 'string') {
          handleChainChanged(chain)
        } else if (typeof chain === 'number') {
          handleChainChanged('0x' + chain.toString(16))
        } else {
          getChainIdFromProvider(provider).then((detectedChainId) => {
            if (detectedChainId) {
              handleChainChanged(detectedChainId)
            }
          })
        }
      }

      provider.on('accountsChanged', onAccounts as (arg: unknown) => void)
      provider.on('chainChanged', onChain as (arg: unknown) => void)

      return () => {
        provider.removeListener('accountsChanged', onAccounts as (arg: unknown) => void)
        provider.removeListener('chainChanged', onChain as (arg: unknown) => void)
      }
    }
  }, [handleAccountsChanged, handleChainChanged])

  const connectWallet = async () => {
    const provider = getEthereumProvider()
    if (!provider) {
      setError('MetaMask is not installed. Please install MetaMask to continue.')
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      const accounts = await provider.request({
        method: 'eth_requestAccounts',
      })
      if (Array.isArray(accounts)) {
        handleAccountsChanged(accounts as string[])
      }
      
      const chain = await getChainIdFromProvider(provider)
      if (chain) {
        handleChainChanged(chain)
      }
    } catch (err: unknown) {
      console.error('Failed to connect wallet:', err)
      const errObj = err as { message?: string }
      setError(errObj.message || 'Failed to connect wallet')
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setWalletAddress(null)
    setBalance(null)
    setError(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('web3_connected')
    }
  }

  const switchToSepolia = async (): Promise<boolean> => {
    const provider = getEthereumProvider()
    if (!provider) return false

    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }],
      })
      return true
    } catch (switchError: unknown) {
      const errObj = switchError as { code?: number; message?: string }
      // Error code 4902 indicates chain has not been added to MetaMask
      if (errObj.code === 4902) {
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0xaa36a7',
                chainName: 'Sepolia Test Network',
                rpcUrls: ['https://rpc.sepolia.org'],
                nativeCurrency: {
                  name: 'Sepolia Ether',
                  symbol: 'SEP',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          })
          return true
        } catch (addError) {
          console.error('Failed to add Sepolia network:', addError)
          return false
        }
      }
      console.error('Failed to switch to Sepolia network:', switchError)
      return false
    }
  }

  const sendInvestmentTransaction = async (amountEth: string): Promise<string> => {
    const provider = getEthereumProvider()
    if (!provider || !walletAddress) {
      throw new Error('Wallet not connected')
    }

    // Double check if on Sepolia
    if (chainId?.toLowerCase() !== '0xaa36a7') {
      const switched = await switchToSepolia()
      if (!switched) {
        throw new Error('Please switch to Sepolia test network to complete this transaction')
      }
    }

    try {
      const hexValue = toWeiHex(amountEth)
      const txParams = {
        from: walletAddress,
        to: walletAddress, // Self-transfer of Sepolia ETH
        value: hexValue,
      }

      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      })

      // Fetch updated balance in background after initiating
      setTimeout(() => updateBalance(walletAddress), 5000)

      return txHash as string
    } catch (err: unknown) {
      console.error('Transaction execution failed:', err)
      const errObj = err as { message?: string }
      throw new Error(errObj.message || 'Transaction rejected or failed.')
    }
  }

  const isConnected = !!walletAddress

  return (
    <Web3Context.Provider
      value={{
        walletAddress,
        chainId,
        networkName,
        balance,
        isConnected,
        isMetaMaskInstalled,
        isConnecting,
        error,
        connectWallet,
        disconnectWallet,
        sendInvestmentTransaction,
        switchToSepolia,
      }}
    >
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}
