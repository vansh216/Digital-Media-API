const express = require('express');
const router = express.Router();
const Wallet = require('../models/Wallet');
const auth = require('../middleware/auth');


router.post('/setup', async (req, res) => {
    await Wallet.deleteMany({}); 
    await Wallet.create({ userId: 'alice', balance: 100.00 });
    await Wallet.create({ userId: 'bob', balance: 50.00 });
    await Wallet.create({ userId: 'mallory', balance: 0.00 }); 
    res.send('Database reset. Users: alice ($100), bob ($50), mallory ($0)');
});


router.get('/', auth, async (req, res) => {
    
    const wallet = await Wallet.findOne({ userId: req.user.id });

    res.json(wallet);
});



router.get('/history/:id', auth, async (req, res) => {
    const {userId} = req.params.id;

    if(!userId){
        return res.json({
            message: "user isn't here...."
        })
    }

    const wallet = await Wallet.findOne({ userId: userId});

    if (!wallet) return res.status(404).send('Wallet not found');

    res.json(wallet.transactions);
});


router.post('/transfer', auth, async (req, res) => {
    const { toUserId, amount } = req.body;
    const fromUserId = req.user.id;

    if(!toUserId || !amount){
        return res.status(400).json({
            message: "all fields are required."
        })
    }

    if(amount <= 0){
        res.status(400).json({
            message: "Please enter an amount greater than 0."
        })
        return;
    }



    try {
        // Fetch Sender
        const sender = await Wallet.findOne({ userId: fromUserId });
        if (!sender) return res.status(404).send('Sender not found');

        // Fetch Receiver
        const receiver = await Wallet.findOne({ userId: toUserId });
        if (!receiver) return res.status(404).send('Receiver not found');

        // Check Balance
        if (sender.balance < amount) {
            return res.status(400).send('Insufficient funds');
        }

        await new Promise(r => setTimeout(r, 100)); 

        sender.balance -= amount;


        sender.transactions.push(`Sent ${amount} to ${toUserId}`);
        await sender.save();


        
        //this is not valid statement according to us....

        // if (amount === 666) {
        //     throw new Error("🔥 SERVER CRASHED! SIMULATED FAILURE 🔥");
        // }


        // Add to Receiver
        receiver.balance += amount;
        receiver.transactions.push(`Received ${amount} from ${fromUserId}`);
        await receiver.save();

        res.json({ msg: 'Transfer successful', newBalance: sender.balance });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error: ' + err.message);
    }
});

module.exports = router;