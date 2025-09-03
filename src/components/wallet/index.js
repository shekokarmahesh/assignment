import React, { useState } from 'react';
import { useWallet } from '../../contexts/WalletContext';
import walletService from '../../services/walletService';
import './index.css';

const WalletComponent = () => {
  const {
    account,
    balance,
    isConnected,
    loading,
    connectWallet,
    sendETH,
    updateBalance,
    isValidAddress,
    isMetaMaskInstalled,
    getMetaMaskInstallUrl,
    getWalletType,
    checkConnectionStatus
  } = useWallet();

  const [sendTo, setSendTo] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setTxHash('');

    if (!sendTo || !sendAmount) {
      setError('Please fill in all fields');
      return;
    }

    if (!isValidAddress(sendTo)) {
      setError('Invalid recipient address');
      return;
    }

    if (parseFloat(sendAmount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (parseFloat(sendAmount) > parseFloat(balance)) {
      setError('Insufficient balance');
      return;
    }

    try {
      const hash = await sendETH(sendTo, sendAmount);
      setTxHash(hash);
      setSendTo('');
      setSendAmount('');
      alert('Transaction sent successfully!');
    } catch (error) {
      setError('Failed to send transaction: ' + error.message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Address copied to clipboard!');
  };

  const handleConnectionDiagnosis = async () => {
    try {
      const status = await checkConnectionStatus();
      console.log('=== Connection Status Diagnosis ===');
      console.log('Has Ethereum:', status.hasEthereum);
      console.log('Is MetaMask:', status.isMetaMask);
      console.log('Is Connected:', status.isConnected);
      console.log('Selected Address:', status.selectedAddress);
      console.log('Chain ID:', status.chainId);
      console.log('Existing Accounts:', status.existingAccounts);
      console.log('==================================');
      
      let message = 'Connection Status:\n';
      message += `• Ethereum Provider: ${status.hasEthereum ? '✅' : '❌'}\n`;
      message += `• MetaMask: ${status.isMetaMask ? '✅' : '❌'}\n`;
      message += `• Connected: ${status.isConnected ? '✅' : '❌'}\n`;
      message += `• Selected Address: ${status.selectedAddress || 'None'}\n`;
      message += `• Chain ID: ${status.chainId || 'Unknown'}\n`;
      message += `• Existing Accounts: ${status.existingAccounts.length}\n\n`;
      
      if (status.existingAccounts.length === 0) {
        message += '⚠️ No accounts connected. Please connect your wallet manually in MetaMask.';
      }
      
      alert(message);
    } catch (error) {
      console.error('Diagnosis failed:', error);
      alert('Diagnosis failed: ' + error.message);
    }
  };

  return (
    <div className="wallet-container">
      <div className="wallet-header">
        <h2>
          <i className="fas fa-wallet me-2"></i>
          DefiGuard Wallet
        </h2>
      </div>

      {!isConnected ? (
        <div className="wallet-connect">
          <div className="text-center">
            <i className="fas fa-plug fa-3x mb-3 text-primary"></i>
            <h4>Connect Your Wallet</h4>
            <p className="text-muted mb-2">
              Connect your Web3 wallet to start sending and receiving ETH
            </p>
            <p className="text-info mb-4">
              <strong>Detected: {getWalletType()}</strong>
            </p>
            
            {!isMetaMaskInstalled() ? (
              <div className="metamask-install">
                <div className="alert alert-warning mb-4">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  No Web3 wallet detected in your browser
                </div>
                <a
                  href={getMetaMaskInstallUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-warning btn-lg me-3"
                >
                  <i className="fab fa-firefox me-2"></i>
                  Install MetaMask
                </a>
                <button
                  className="btn btn-outline-secondary btn-lg me-2"
                  onClick={() => window.location.reload()}
                >
                  <i className="fas fa-sync-alt me-2"></i>
                  Refresh Page
                </button>
                <button
                  className="btn btn-info btn-sm"
                  onClick={() => walletService.debugWalletEnvironment()}
                >
                  <i className="fas fa-bug me-1"></i>
                  Debug
                </button>
              </div>
            ) : (
              <div>
                {getWalletType() === 'Trust Wallet' && (
                  <div className="alert alert-info mb-3">
                    <i className="fas fa-info-circle me-2"></i>
                    <strong>Trust Wallet detected!</strong> Make sure your wallet is unlocked and connected to this site.
                  </div>
                )}
                {getWalletType() === 'MetaMask' && (
                  <div className="alert alert-info mb-3">
                    <i className="fas fa-info-circle me-2"></i>
                    <strong>MetaMask detected!</strong> If connection fails, please:
                    <ul className="mb-0 mt-2">
                      <li>Make sure MetaMask is unlocked</li>
                      <li>Check if this site is connected in MetaMask settings</li>
                      <li>Try refreshing the page</li>
                    </ul>
                  </div>
                )}
                <button
                  className="btn btn-primary btn-lg mb-2"
                  onClick={connectWallet}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <i className="fab fa-ethereum me-2"></i>
                      Connect {getWalletType()}
                    </>
                  )}
                </button>
                <br />
                <button
                  className="btn btn-info btn-sm me-2"
                  onClick={() => walletService.debugWalletEnvironment()}
                >
                  <i className="fas fa-bug me-1"></i>
                  Debug Info
                </button>
                <button
                  className="btn btn-warning btn-sm"
                  onClick={handleConnectionDiagnosis}
                >
                  <i className="fas fa-stethoscope me-1"></i>
                  Diagnose
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="wallet-dashboard">
          {/* Account Info */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-user-circle me-2"></i>
                Account Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-8">
                  <label className="form-label">Wallet Address:</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      value={account}
                      readOnly
                    />
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => copyToClipboard(account)}
                    >
                      <i className="fas fa-copy"></i>
                    </button>
                  </div>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Balance:</label>
                  <div className="balance-display">
                    <span className="balance-amount">
                      {parseFloat(balance).toFixed(4)} ETH
                    </span>
                    <button
                      className="btn btn-link btn-sm"
                      onClick={updateBalance}
                      disabled={loading}
                    >
                      <i className="fas fa-sync-alt"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Send ETH */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="fas fa-paper-plane me-2"></i>
                Send ETH
              </h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSend}>
                <div className="mb-3">
                  <label className="form-label">Recipient Address:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={sendTo}
                    onChange={(e) => setSendTo(e.target.value)}
                    placeholder="0x..."
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Amount (ETH):</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="form-control"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    placeholder="0.0"
                  />
                  <div className="form-text">
                    Available: {parseFloat(balance).toFixed(4)} ETH
                  </div>
                </div>
                {error && (
                  <div className="alert alert-danger" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane me-2"></i>
                      Send ETH
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Transaction Hash */}
          {txHash && (
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">
                  <i className="fas fa-receipt me-2"></i>
                  Transaction Sent
                </h5>
              </div>
              <div className="card-body">
                <p>Transaction Hash:</p>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    value={txHash}
                    readOnly
                  />
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => copyToClipboard(txHash)}
                  >
                    <i className="fas fa-copy"></i>
                  </button>
                </div>
                <div className="mt-2">
                  <small className="text-muted">
                    <i className="fas fa-info-circle me-1"></i>
                    Your transaction is being processed on the blockchain
                  </small>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WalletComponent;
