import React from 'react';
import Header from '../../components/header';
import Footer from '../../components/footer';
import WalletComponent from '../../components/wallet';
import { WalletProvider } from '../../contexts/WalletContext';
import './index.css';

const WalletPage = () => {
  return (
    <WalletProvider>
      <div className="wallet-page">
        <Header />
        <main className="main-content" style={{ minHeight: '70vh', paddingTop: '100px' }}>
          <div className="container">
            <WalletComponent />
          </div>
        </main>
        <Footer />
      </div>
    </WalletProvider>
  );
};

export default WalletPage;
