module.exports = (req, res, next)=>{
    const userId = req.header('x-user-id');
    if (!userId) {
        return res.status(401).json({ msg: 'No user ID header, authorization denied' });
    }
    req.user = { id: userId };
    next();
};