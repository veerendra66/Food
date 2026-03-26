const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
    // Start an in-memory MongoDB Server with fixed port
    const mongod = await MongoMemoryServer.create({
        instance: {
            port: 27017,
        }
    });

    const uri = mongod.getUri();
    console.log("==========================================");
    console.log("InMemory MongoDB Instance Successfully Started!");
    console.log("Database URI: ", uri);
    console.log("Keep this terminal open. Microservices will connect to this Local DB dynamically.");
    console.log("==========================================");
})();
