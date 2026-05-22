## **Blockchain-Integrated Real Estate Platform**  

### **Overview**  
This project aims to innovate the real estate industry by integrating blockchain technology, cryptocurrency, and NFTs into a user-friendly platform. It provides secure, transparent, and efficient solutions for buying, selling, and investing in real estate.  

---

### **Key Features**  
- **Tokenized Real Estate**: Convert properties into NFTs, enabling fractional ownership.  
- **Smart Contracts**: Automate and secure property transactions.  
- **Crypto Payments**: Accept cryptocurrency for purchases, rentals, and investments.  
- **NFT Marketplace**: Buy, sell, or trade tokenized property assets.  
- **Blockchain Registry**: Maintain tamper-proof records of ownership and transactions.  
- **Loyalty Rewards**: Earn tokens through platform activity and referrals.  

---

### **Technologies**  
- **Blockchain**: Ethereum, Binance Smart Chain.  
- **Frontend**: Next.js.  
- **Backend**: Node.js.
- **Database**: MongoDB for decentralized storage.  
- **Wallet Integration**: MetaMask, Trust Wallet, and more.  

---

### **Implemented Assignment Requirements**

We have successfully integrated a native MetaMask wallet connection layer into the frontend using standard EIP-1193 provider APIs. This guarantees full compatibility with Next.js and the modern **React 19 RC** runtime without introducing external dependency bloat.

#### **1. Wallet Connection & Detection**
- Added **"Connect Wallet"** buttons to the main Navbar and the Sign-In modal.
- Checks for `window.ethereum` and verifies the presence of MetaMask. If not detected, alerts the user to install MetaMask.

#### **2. UI Integration & Display**
- Dynamically shows the connected user's **truncated wallet address** (`0x1234...5678`) in both Desktop and Mobile Navbar views.
- Fetches and displays the user's live **ETH balance** in the navbar.

#### **3. Account Management & Disconnect**
- Listens reactively to account switching via `accountsChanged` events.
- Implements an explicit **Disconnect** flow. It clears all connection states and persists user preferences via `localStorage` to prevent automatic re-connection loops.

#### **4. Network Management (Sepolia Test Network)**
- Automatically checks if the user is connected to the **Sepolia Test Network** (Chain ID `0xaa36a7`).
- Displays responsive status badges: `Sepolia` (green pulse) or `Wrong Network` (amber warning badge).
- Handles network switching requests. If Sepolia is missing from the user's wallet, it automatically prompts the user to add the network (`wallet_addEthereumChain`) with default public RPC endpoints and Etherscan block explorers.

#### **5. Transaction Handling & Feedback**
- Integrated a live transaction mechanism in the **Property Fractional Ownership Slider / Invest Card**.
- Selecting tokens and clicking **"Invest Now"** triggers a real MetaMask transaction.
- To demonstrate transactions without needing a smart contract deployment, it initiates a real transfer of a micro-amount (`0.0001 ETH` per token) from the user **to their own address** (self-transfer).
- Provides instant, interactive feedback: shows a pending loader state during MetaMask approval and transaction mining, catches rejection/insufficient balance errors, and displays a success notification with a direct link to the transaction on **Sepolia Etherscan**.

---

### **Getting Started**

#### **Prerequisites**
- **Node.js**: v20.x or higher
- **MetaMask Extension** installed in the browser.
- A small amount of **Sepolia Testnet ETH** (for testing the investment transaction).

#### **Installation & Running**
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start the development server**:
   ```bash
   npm start
   ```
3. **Open the web application**:
   Navigate to `http://localhost:3000` in your browser.