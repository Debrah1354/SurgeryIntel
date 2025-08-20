import crypto from "crypto";

export interface BlockchainTransaction {
  id: string;
  type: string;
  description: string;
  timestamp: Date;
  hash: string;
  previousHash: string;
  data: any;
}

export interface BlockchainBlock {
  number: number;
  transactions: BlockchainTransaction[];
  hash: string;
  previousHash: string;
  timestamp: Date;
}

class BlockchainMock {
  private blocks: BlockchainBlock[] = [];
  private pendingTransactions: BlockchainTransaction[] = [];
  private blockNumber = 0;

  constructor() {
    // Create genesis block
    this.createGenesisBlock();
  }

  private createGenesisBlock() {
    const genesisBlock: BlockchainBlock = {
      number: 0,
      transactions: [],
      hash: "0x0000000000000000000000000000000000000000",
      previousHash: "0x0000000000000000000000000000000000000000",
      timestamp: new Date()
    };
    this.blocks.push(genesisBlock);
  }

  private calculateHash(block: Omit<BlockchainBlock, 'hash'>): string {
    const blockString = JSON.stringify({
      number: block.number,
      transactions: block.transactions,
      previousHash: block.previousHash,
      timestamp: block.timestamp.toISOString()
    });
    
    return "0x" + crypto.createHash('sha256').update(blockString).digest('hex').substring(0, 32);
  }

  private calculateTransactionHash(transaction: Omit<BlockchainTransaction, 'hash'>): string {
    const txString = JSON.stringify({
      id: transaction.id,
      type: transaction.type,
      description: transaction.description,
      timestamp: transaction.timestamp.toISOString(),
      data: transaction.data
    });
    
    return "0x" + crypto.createHash('sha256').update(txString).digest('hex').substring(0, 32);
  }

  addTransaction(type: string, description: string, data: any): string {
    const transaction: Omit<BlockchainTransaction, 'hash'> = {
      id: crypto.randomUUID(),
      type,
      description,
      timestamp: new Date(),
      previousHash: this.getLastBlock().hash,
      data
    };

    const hash = this.calculateTransactionHash(transaction);
    const fullTransaction: BlockchainTransaction = { ...transaction, hash };
    
    this.pendingTransactions.push(fullTransaction);
    
    // Auto-mine blocks when we have transactions
    if (this.pendingTransactions.length >= 1) {
      this.mineBlock();
    }
    
    return hash;
  }

  private mineBlock() {
    this.blockNumber++;
    const previousBlock = this.getLastBlock();
    
    const newBlock: Omit<BlockchainBlock, 'hash'> = {
      number: this.blockNumber,
      transactions: [...this.pendingTransactions],
      previousHash: previousBlock.hash,
      timestamp: new Date()
    };

    const hash = this.calculateHash(newBlock);
    const fullBlock: BlockchainBlock = { ...newBlock, hash };
    
    this.blocks.push(fullBlock);
    this.pendingTransactions = [];
    
    return fullBlock;
  }

  getLastBlock(): BlockchainBlock {
    return this.blocks[this.blocks.length - 1];
  }

  getAllBlocks(): BlockchainBlock[] {
    return [...this.blocks];
  }

  getAllTransactions(): BlockchainTransaction[] {
    return this.blocks.flatMap(block => block.transactions);
  }

  getRecentTransactions(limit: number): BlockchainTransaction[] {
    const allTransactions = this.getAllTransactions();
    return allTransactions
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  verifyChain(): boolean {
    for (let i = 1; i < this.blocks.length; i++) {
      const currentBlock = this.blocks[i];
      const previousBlock = this.blocks[i - 1];

      // Verify current block hash
      const calculatedHash = this.calculateHash({
        number: currentBlock.number,
        transactions: currentBlock.transactions,
        previousHash: currentBlock.previousHash,
        timestamp: currentBlock.timestamp
      });

      if (currentBlock.hash !== calculatedHash) {
        return false;
      }

      // Verify link to previous block
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }

  getStats() {
    const allTransactions = this.getAllTransactions();
    return {
      totalBlocks: this.blocks.length,
      totalTransactions: allTransactions.length,
      lastBlockTime: this.blocks.length > 1 ? 
        new Date().getTime() - this.getLastBlock().timestamp.getTime() : 0,
      avgBlockTime: this.blocks.length > 1 ? 
        (this.getLastBlock().timestamp.getTime() - this.blocks[1].timestamp.getTime()) / (this.blocks.length - 1) : 0
    };
  }
}

export const blockchain = new BlockchainMock();

// Export a function to log transactions to the blockchain
export const logToLedger = (type: string, description: string, data?: any): string => {
  return blockchain.addTransaction(type, description, data);
};
