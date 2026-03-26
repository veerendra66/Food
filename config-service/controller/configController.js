const Config = require('../models/configModel');

exports.getConfig = async (req, res) => {
    try {
        let config = await Config.findOne();
        if (!config) config = await Config.create({ totalTables: 20 });
        res.json(config);
    } catch(err) { res.status(500).json({ error: err.message }); }
};

exports.updateConfig = async (req, res) => {
    try {
        let config = await Config.findOne();
        if (!config) config = new Config({ totalTables: req.body.totalTables });
        else config.totalTables = req.body.totalTables;
        await config.save();
        res.json(config);
    } catch(err) { res.status(500).json({ error: err.message }); }
};
