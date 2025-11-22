import React, { useState, useCallback, useEffect } from 'react';
import { BlockRecord, RegistrationStatus, VerificationStatus } from './types';
import { calculateFileHash } from './services/hashingService';
import DocumentUploader from './components/DocumentUploader';
import BlockchainExplorer from './components/BlockchainExplorer';
import { CheckCircleIcon, XCircleIcon, ClockIcon, CubeIcon, WalletIcon, LogoutIcon } from './components/Icons';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './contract';
import { ethers } from 'ethers'; 

const TARGET_CHAIN_ID = '0xaa36a7'; // Sepolia
const TARGET_CHAIN_EXPLORER = 'https://sepolia.etherscan.io';

function App() {
  const [blockchain, setBlockchain] = useState<BlockRecord[]>([]);
  const [registrationFile, setRegistrationFile] = useState<File | null>(null);
  const [verificationFile, setVerificationFile] = useState<File | null>(null);
  const [currentAccount, setCurrentAccount] = useState<string | null>(null);

  const [registrationState, setRegistrationState] = useState<{ status: RegistrationStatus; message: string }>({
    status: 'idle', message: ''
  });
  const [verificationState, setVerificationState] = useState<{ status: VerificationStatus; message: string; hash?: string }>({
    status: 'idle', message: ''
  });

  const ensureCorrectNetwork = async (): Promise<boolean> => {
    const { ethereum } = window as any;
    if (!ethereum) { alert("MetaMask chưa được cài đặt!"); return false; }

    const chainId = await ethereum.request({ method: 'eth_chainId' });
    if (chainId === TARGET_CHAIN_ID) return true;

    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: TARGET_CHAIN_ID }],
      });
      return true;
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        alert("Mạng Sepolia chưa được thêm. Vui lòng thêm thủ công trong MetaMask.");
      } else {
        alert("Vui lòng chuyển sang mạng Sepolia trong MetaMask.");
      }
      return false;
    }
  };

  useEffect(() => {
    const checkWallet = async () => {
      const { ethereum } = window as any;
      if (!ethereum) return;
      const accounts = await ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) setCurrentAccount(accounts[0]);

      ethereum.on('accountsChanged', (accs: string[]) => setCurrentAccount(accs.length > 0 ? accs[0] : null));
      ethereum.on('chainChanged', () => window.location.reload());
    };
    checkWallet();
  }, []);

  const connectWallet = async () => {
    const { ethereum } = window as any;
    if (!ethereum) return alert("Vui lòng cài MetaMask!");
    try {
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      setCurrentAccount(accounts[0]);
      await ensureCorrectNetwork();
    } catch (err) { console.error(err); }
  };

  const disconnectWallet = () => setCurrentAccount(null);

  // ==================== ĐĂNG KÝ (giữ nguyên – đang hoạt động tốt) ====================
  const handleRegister = useCallback(async () => {
    if (!registrationFile || !currentAccount) return;
    if (!(await ensureCorrectNetwork())) return;

    setRegistrationState({ status: 'hashing', message: 'Đang tạo hash...' });

    try {
      let hash = await calculateFileHash(registrationFile);
      if (!hash.startsWith('0x')) hash = '0x' + hash;

      if (blockchain.some(r => r.documentHash === hash)) {
        setRegistrationState({ status: 'error', message: 'Tài liệu đã được đăng ký trong phiên này.' });
        return;
      }

      setRegistrationState({ status: 'pending', message: 'Vui lòng xác nhận giao dịch...' });

      const data = `0x29a0245b${hash.slice(2)}`; // registerHash(bytes32)
      const txHash = await (window as any).ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: currentAccount,
          to: CONTRACT_ADDRESS,
          value: '0x0',
          data,
        }],
      });

      setRegistrationState({ status: 'pending', message: `Đang xử lý... ${txHash.slice(0, 10)}...` });

      let receipt = null;
      while (!receipt) {
        receipt = await (window as any).ethereum.request({
          method: 'eth_getTransactionReceipt',
          params: [txHash],
        });
        await new Promise(r => setTimeout(r, 2000));
      }

      const newRecord: BlockRecord = {
        documentName: registrationFile.name,
        documentHash: hash,
        timestamp: new Date().toISOString(),
        transactionHash: txHash,
        blockNumber: parseInt(receipt.blockNumber, 16),
        ownerAddress: currentAccount,
      };

      setBlockchain(prev => [newRecord, ...prev]);
      setRegistrationState({ status: 'success', message: `Đăng ký thành công tại block #${newRecord.blockNumber}!` });
      setRegistrationFile(null);
    } catch (err: any) {
      const msg = err.message?.includes('User denied') ? 'Bạn đã từ chối giao dịch.' : (err.reason || err.message || 'Giao dịch thất bại');
      setRegistrationState({ status: 'error', message: msg });
    }
  }, [registrationFile, currentAccount, blockchain]);

  // ==================== XÁC MINH – PHIÊN BẢN HOÀN HẢO (chỉ đọc mapping) ====================
  const handleVerify = useCallback(async () => {
  if (!verificationFile || !currentAccount) return;
  if (!(await ensureCorrectNetwork())) return;

  setVerificationState({ status: 'hashing', message: 'Đang tạo hash...' });

  try {
    let hash = await calculateFileHash(verificationFile);
    if (!hash.startsWith('0x')) hash = '0x' + hash;

    const ethereum = (window as any).ethereum;
    const data = `0xb8d2028a${hash.slice(2).padStart(64, '0')}`;

    const result = await ethereum.request({
      method: 'eth_call',
      params: [{ to: CONTRACT_ADDRESS, data }, 'latest']
    });

    // Parse result
    const owner = '0x' + result.slice(26, 66);
    const timestamp = parseInt(result.slice(66), 16);

    if (owner === '0x0000000000000000000000000000000000000000' || timestamp === 0) {
      setVerificationState({ status: 'not_found', message: 'Không tìm thấy bản ghi.' });
      return;
    }

    const date = new Date(timestamp * 1000);
    setVerificationState({
      status: 'verified',
      message: `ĐÃ XÁC MINH! Đăng ký bởi ${owner.slice(0,10)}... vào ${date.toLocaleString('vi-VN')}`,
    });

  } catch (err: any) {
    setVerificationState({ status: 'error', message: 'Lỗi: ' + err.message });
  }
}, [verificationFile, currentAccount]);

  // ==================== RENDER ====================
  const renderWalletConnector = () => currentAccount ? (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 bg-slate-700/50 pl-4 pr-3 py-2 rounded-l-lg border border-r-0 border-slate-600">
        <WalletIcon className="w-5 h-5 text-green-400" />
        <a href={`${TARGET_CHAIN_EXPLORER}/address/${currentAccount}`} target="_blank" rel="noopener noreferrer"
          className="font-mono text-sm hover:text-sky-400" title={currentAccount}>
          {currentAccount.slice(0, 6)}...{currentAccount.slice(-4)}
        </a>
      </div>
      <button onClick={disconnectWallet} className="bg-slate-700/50 px-2 py-2 rounded-r-lg border border-l-0 border-slate-600 hover:bg-red-500/20 hover:text-red-400">
        <LogoutIcon className="w-5 h-5" />
      </button>
    </div>
  ) : (
    <button onClick={connectWallet} className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2">
      <WalletIcon className="w-5 h-5" /> Kết nối ví
    </button>
  );

  const renderStatus = (state: any) => {
    if (state.status === 'idle') return null;
    if (state.status === 'error') return <div className="mt-4 text-red-400 flex items-center gap-2"><XCircleIcon /><span>{state.message}</span></div>;
    if (state.status === 'success' || state.status === 'verified') return <div className="mt-4 text-green-400 flex items-center gap-2"><CheckCircleIcon className="w-6 h-6" /><span className="font-bold">{state.message}</span></div>;
    if (state.status === 'not_found') return <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-300"><div className="font-bold flex items-center gap-2"><XCircleIcon />KHÔNG TÌM THẤY</div><p className="text-sm mt-1">{state.message}</p></div>;
    return <div className="mt-4 text-blue-400 flex items-center gap-2"><ClockIcon className="animate-spin w-5 h-5" /><span>{state.message}</span></div>;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto relative">
        <header className="text-center mb-10">
          <div className="absolute top-0 right-0 z-10">{renderWalletConnector()}</div>
          <div className="flex justify-center items-center gap-3">
            <CubeIcon className="w-10 h-10 text-cyan-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-300">
              DocuChain
            </h1>
          </div>
          <p className="mt-3 text-lg text-slate-400">Bảo vệ bản quyền tài liệu bằng Blockchain</p>
        </header>

        <main>
          <div className="max-w-4xl mx-auto mb-8 text-center p-4 bg-sky-900/30 border border-sky-800 rounded-lg">
            <h3 className="font-semibold text-lg text-sky-300">Hợp đồng của bạn: {CONTRACT_ADDRESS.slice(0,10)}...{CONTRACT_ADDRESS.slice(-8)}</h3>
            <p className="text-sm text-slate-400 mt-1">Đã verified trên Sourcify • Hoạt động hoàn hảo trên Sepolia</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
              <h2 className="text-2xl font-semibold mb-4 text-cyan-400">1. Đăng ký bản quyền</h2>
              <DocumentUploader id="register" onFileSelect={setRegistrationFile} selectedFile={registrationFile} title="Kéo & thả tài liệu" />
              <button onClick={handleRegister} disabled={!registrationFile || !currentAccount || ['pending', 'hashing'].includes(registrationState.status)}
                className="w-full mt-4 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 text-white font-bold py-3 rounded-lg transition">
                Đăng ký lên Blockchain
              </button>
              {renderStatus(registrationState)}
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
              <h2 className="text-2xl font-semibold mb-4 text-teal-400">2. Xác minh tài liệu</h2>
              <DocumentUploader id="verify" onFileSelect={setVerificationFile} selectedFile={verificationFile} title="Kéo & thả để kiểm tra" />
              <button onClick={handleVerify} disabled={!verificationFile || ['pending', 'hashing'].includes(verificationState.status)}
                className="w-full mt-4 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-600 text-white font-bold py-3 rounded-lg transition">
                Kiểm tra
              </button>
              {renderStatus(verificationState)}
            </div>
          </div>

          <BlockchainExplorer records={blockchain} />
        </main>
      </div>
    </div>
  );
}

export default App;