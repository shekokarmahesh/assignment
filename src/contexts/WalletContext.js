import React, { createContext, useContext, useState, useEffect } from 'react';
import walletService from '../services/walletService';

const WalletContext = createContext();

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    setLoading(true);
    try {
      const connectedAccount = await walletService.connectWallet();
      setAccount(connectedAccount);
      setIsConnected(true);
      await updateBalance();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      alert('Failed to connect wallet: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateBalance = async () => {
    if (account) {
      const newBalance = await walletService.getBalance(account);
      setBalance(newBalance);
    }
  };

  const sendETH = async (to, amount) => {
    setLoading(true);
    try {
      const txHash = await walletService.sendTransaction(to, amount);
      await updateBalance(); // Update balance after transaction
      return txHash;
    } catch (error) {
      console.error('Failed to send ETH:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          setAccount(null);
          setIsConnected(false);
          setBalance('0');
        } else {
          const newAccount = accounts[0];
          setAccount(newAccount);
          if (newAccount) {
            walletService.getBalance(newAccount).then(setBalance);
          }
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, []);

  // Update balance periodically
  useEffect(() => {
    if (isConnected && account) {
      const updateBalanceForAccount = async () => {
        const newBalance = await walletService.getBalance(account);
        setBalance(newBalance);
      };
      
      const interval = setInterval(updateBalanceForAccount, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [isConnected, account]);

  const value = {
    account,
    balance,
    isConnected,
    loading,
    connectWallet,
    sendETH,
    updateBalance,
    formatAddress: walletService.formatAddress,
    isValidAddress: walletService.isValidAddress,
    isMetaMaskInstalled: walletService.isMetaMaskInstalled,
    getMetaMaskInstallUrl: walletService.getMetaMaskInstallUrl,
    getWalletType: walletService.getWalletType,
    checkConnectionStatus: walletService.checkConnectionStatus
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
