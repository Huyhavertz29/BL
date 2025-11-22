// src/contract.ts – Hợp đồng thật, verified trên Sepolia, tương thích ethers v6
export const CONTRACT_ADDRESS = '0x7a20aa30922856f6a7b26694646a9d9d2a818164';  // Hợp đồng DocumentRegistry thật

export const CONTRACT_ABI = [
  {
    "inputs": [{ "internalType": "bytes32", "name": "documentHash", "type": "bytes32" }],
    "name": "registerHash",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "bytes32", "name": "", "type": "bytes32" }],
    "name": "registrations",
    "outputs": [
      { "internalType": "address", "name": "owner", "type": "address" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "owner", "type": "address" },
      { "indexed": true, "internalType": "bytes32", "name": "documentHash", "type": "bytes32" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "DocumentRegistered",
    "type": "event"
  }
] as const;