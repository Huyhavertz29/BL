import React from 'react';
import { BlockRecord } from '../types';
import { CubeTransparentIcon } from './Icons';

interface BlockchainExplorerProps {
  records: BlockRecord[];
}

const TARGET_CHAIN_EXPLORER = 'https://sepolia.etherscan.io';

const BlockchainExplorer: React.FC<BlockchainExplorerProps> = ({ records }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
      <h2 className="text-2xl font-semibold mb-4 text-slate-300">Sổ cái Blockchain (Mạng {TARGET_CHAIN_EXPLORER.includes('sepolia') ? 'Sepolia' : 'Mainnet'})</h2>
      <div className="overflow-x-auto">
        {records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500">
            <CubeTransparentIcon className="w-16 h-16 mb-4" />
            <p>Chưa có giao dịch nào được ghi nhận trong phiên này.</p>
            <p>Hãy đăng ký tài liệu để bắt đầu.</p>
          </div>
        ) : (
          <table className="w-full text-sm text-left text-slate-400">
            <thead className="text-xs text-slate-300 uppercase bg-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-3 rounded-l-lg">Khối #</th>
                <th scope="col" className="px-6 py-3">Tên tài liệu</th>
                <th scope="col" className="px-6 py-3">Dấu vân tay (Hash)</th>
                <th scope="col" className="px-6 py-3">Địa chỉ ví</th>
                <th scope="col" className="px-6 py-3">Thời gian</th>
                <th scope="col" className="px-6 py-3 rounded-r-lg">Mã giao dịch</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.transactionHash} className="bg-slate-800 border-b border-slate-700 hover:bg-slate-700/50">
                  <td className="px-6 py-4 font-medium text-slate-200">{record.blockNumber}</td>
                  <td className="px-6 py-4 truncate max-w-xs">{record.documentName}</td>
                  <td className="px-6 py-4 font-mono text-cyan-400 truncate max-w-xs" title={record.documentHash}>
                    {record.documentHash.substring(0, 20)}...
                  </td>
                   <td className="px-6 py-4 font-mono text-slate-300 truncate max-w-xs">
                      <a 
                        href={`${TARGET_CHAIN_EXPLORER}/address/${record.ownerAddress}`} 
                        target="_blank" rel="noopener noreferrer" 
                        className="hover:text-sky-400 transition-colors"
                        title={record.ownerAddress}
                      >
                        {record.ownerAddress.substring(0, 10)}...
                      </a>
                  </td>
                  <td className="px-6 py-4">{new Date(record.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4 font-mono text-teal-400 truncate max-w-xs">
                     <a 
                        href={`${TARGET_CHAIN_EXPLORER}/tx/${record.transactionHash}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="hover:text-teal-300 transition-colors"
                        title={record.transactionHash}
                      >
                       {record.transactionHash.substring(0, 20)}...
                      </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BlockchainExplorer;