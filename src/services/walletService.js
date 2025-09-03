import Web3 from 'web3';
import detectEthereumProvider from '@metamask/detect-provider';

class WalletService {
  constructor() {
    this.web3 = null;
    this.account = null;
    this.isConnected = false;
  }

  async detectProvider() {
    // First, check if window.ethereum exists
    if (typeof window !== 'undefined' && window.ethereum) {
      this.web3 = new Web3(window.ethereum);
      return true;
    }

    // Then try the detect-provider library with timeout
    try {
      const provider = await detectEthereumProvider({ 
        timeout: 3000,
        mustBeMetaMask: false 
      });
      
      if (provider) {
        this.web3 = new Web3(provider);
        return true;
      }
    } catch (error) {
      console.warn('Provider detection failed:', error);
    }

    return false;
  }

  async connectWallet() {
    try {
      // Check if we're in a browser environment
      if (typeof window === 'undefined') {
        throw new Error('Wallet connection is only available in browser environment.');
      }

      if (!this.web3) {
        const hasProvider = await this.detectProvider();
        if (!hasProvider) {
          throw new Error('No Web3 wallet detected. Please install MetaMask, Trust Wallet, or another compatible wallet.');
        }
      }

      // Try to request accounts with better error handling
      let accounts;
      try {
        // First, check if there are already connected accounts
        const existingAccounts = await this.checkExistingAccounts();
        console.log('Existing accounts before request:', existingAccounts);
        
        accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });
        
        console.log('Accounts after request:', accounts);
      } catch (requestError) {
        console.error('Account request error:', requestError);
        
        // Handle specific wallet errors
        if (requestError.code === -32603) {
          throw new Error('Wallet is locked or not active. Please unlock your wallet and try again.');
        } else if (requestError.code === 4001) {
          throw new Error('Connection request was rejected by the user.');
        } else if (requestError.code === -32002) {
          throw new Error('Connection request is already pending. Please check your wallet.');
        } else {
          throw new Error(`Wallet connection failed: ${requestError.message} (Code: ${requestError.code})`);
        }
      }

      if (accounts.length > 0) {
        this.account = accounts[0];
        this.isConnected = true;
        return this.account;
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      throw error;
    }
  }

  async getBalance(address = this.account) {
    if (!this.web3 || !address) return '0';
    
    try {
      const balance = await this.web3.eth.getBalance(address);
      return this.web3.utils.fromWei(balance, 'ether');
    } catch (error) {
      console.error('Error getting balance:', error);
      return '0';
    }
  }

  async sendTransaction(to, amount) {
    if (!this.web3 || !this.account) {
      throw new Error('Wallet not connected');
    }

    try {
      const valueInWei = this.web3.utils.toWei(amount, 'ether');
      
      const txParams = {
        from: this.account,
        to: to,
        value: valueInWei,
        gas: '21000'
      };

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [txParams]
      });

      return txHash;
    } catch (error) {
      console.error('Error sending transaction:', error);
      throw error;
    }
  }

  async getTransactionReceipt(txHash) {
    if (!this.web3) return null;
    
    try {
      return await this.web3.eth.getTransactionReceipt(txHash);
    } catch (error) {
      console.error('Error getting transaction receipt:', error);
      return null;
    }
  }

  formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  isValidAddress(address) {
    return this.web3 ? this.web3.utils.isAddress(address) : false;
  }

  // Check if MetaMask or compatible wallet is installed
  isMetaMaskInstalled() {
    return typeof window !== 'undefined' && 
           ((window.ethereum && (window.ethereum.isMetaMask || window.ethereum.isTrust || window.ethereum.isTrustWallet)) || 
           (window.web3 && window.web3.currentProvider));
  }

  // Get the wallet type
  getWalletType() {
    if (typeof window === 'undefined' || !window.ethereum) return 'None';
    
    if (window.ethereum.isMetaMask) return 'MetaMask';
    if (window.ethereum.isTrust || window.ethereum.isTrustWallet) return 'Trust Wallet';
    if (window.ethereum.isConnected) return 'Unknown Web3 Wallet';
    return 'Web3 Provider';
  }

  // Check if wallet has accounts available (without requesting)
  async checkExistingAccounts() {
    if (typeof window === 'undefined' || !window.ethereum) return [];
    
    try {
      const accounts = await window.ethereum.request({
        method: 'eth_accounts'
      });
      return accounts;
    } catch (error) {
      console.warn('Could not check existing accounts:', error);
      return [];
    }
  }

  // Check MetaMask connection status
  async checkConnectionStatus() {
    const status = {
      hasEthereum: typeof window !== 'undefined' && !!window.ethereum,
      isMetaMask: typeof window !== 'undefined' && window.ethereum?.isMetaMask,
      isConnected: typeof window !== 'undefined' && window.ethereum?.isConnected?.(),
      selectedAddress: typeof window !== 'undefined' && window.ethereum?.selectedAddress,
      chainId: typeof window !== 'undefined' && window.ethereum?.chainId,
      existingAccounts: []
    };

    if (status.hasEthereum) {
      status.existingAccounts = await this.checkExistingAccounts();
    }

    return status;
  }

  // Get installation URL for MetaMask
  getMetaMaskInstallUrl() {
    return 'https://metamask.io/download/';
  }

  // Debug method to check what's available
  async debugWalletEnvironment() {
    console.log('=== Wallet Environment Debug ===');
    console.log('window.ethereum:', typeof window !== 'undefined' ? window.ethereum : 'undefined');
    console.log('window.web3:', typeof window !== 'undefined' ? window.web3 : 'undefined');
    console.log('Wallet Type:', this.getWalletType());
    console.log('isMetaMaskInstalled:', this.isMetaMaskInstalled());
    
    if (typeof window !== 'undefined' && window.ethereum) {
      console.log('Ethereum Provider Details:');
      console.log('- isMetaMask:', window.ethereum.isMetaMask);
      console.log('- isTrust:', window.ethereum.isTrust);
      console.log('- isTrustWallet:', window.ethereum.isTrustWallet);
      console.log('- isConnected:', window.ethereum.isConnected?.());
      console.log('- chainId:', window.ethereum.chainId);
      console.log('- selectedAddress:', window.ethereum.selectedAddress);
      
      // Check for existing accounts
      const existingAccounts = await this.checkExistingAccounts();
      console.log('- Existing accounts:', existingAccounts);
    }
    
    console.log('User Agent:', typeof navigator !== 'undefined' ? navigator.userAgent : 'undefined');
    console.log('================================');
  }
}

const walletServiceInstance = new WalletService();
export default walletServiceInstance;
