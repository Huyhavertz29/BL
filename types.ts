// Thêm định nghĩa toàn cục để TypeScript nhận diện window.ethereum từ MetaMask
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: any[] | Record<string, any> }) => Promise<any>;
      on: (event: string, handler: (...args: any[]) => void) => void;
      removeListener: (event: string, handler: (...args: any[]) => void) => void;
    };
  }
}

export interface BlockRecord {
  documentName: string;
  documentHash: string;
  timestamp: string;
  transactionHash: string;
  blockNumber: number;
  ownerAddress: string; // Địa chỉ ví của người đăng ký
}

export type RegistrationStatus = 'idle' | 'hashing' | 'pending' | 'success' | 'error';
export type VerificationStatus = 'idle' | 'hashing' | 'pending' | 'verified' | 'not_found' | 'error';