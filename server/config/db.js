// const mongoose = require('mongoose');

// module.exports = async function connectDB() {
//   const uri = process.env.MONGO_URI;
//   if (!uri) throw new Error('MONGO_URI is not defined in environment variables');
//   mongoose.set('strictQuery', true);
//   const conn = await mongoose.connect(uri);
//   console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
//   return conn;
// };

















const mongoose = require('mongoose');

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = {
        conn: null,
        promise: null
    };
}

async function connectDB() {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error('MONGO_URI is not defined in environment variables');
    }

    mongoose.set('strictQuery', true);

    // Reuse existing connection
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    // Reuse connection attempt
    if (!cached.promise) {
        const options = {
            bufferCommands: false,
            serverSelectionTimeoutMS: 10000
        };

        cached.promise = mongoose.connect(uri, options)
            .then(connection => {
                console.log(
                    `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
                );

                return connection;
            })
            .catch(error => {
                cached.promise = null;
                throw error;
            });
    }

    try {
        cached.conn = await cached.promise;
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        cached.conn = null;
        throw error;
    }
}

module.exports = connectDB;
