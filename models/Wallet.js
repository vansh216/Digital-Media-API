const mongoose = require('mongoose');

const WalletSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  balance: { 
    type: Number, 
    default: 100.00 
  },
  transactions: [
    {
        type: String 
    }
  ]
});

module.exports = mongoose.model('Wallet', WalletSchema);