import mongoose from "mongoose";
import { dbName } from "@/constants/dbname";
 
export const connectDB = async () => {
    try {
        mongoose.connect(process.env.MONGO_URI! + dbName);  
        const mongooseConnection = mongoose.connection;
        
        mongooseConnection.on("connected", () => {
            console.log("Connected to the database");
        });

        mongooseConnection.on("error", (err) => {
            console.log("Error connecting to the database: ", err);
            // this call will terminate the node process immediately withoud
            // waiting for any pending operations to complete
            // process.exit();
            // Instead, we can set exitCode (property),
            // Node will exit naturally when the event loop is empty:
            process.exitCode = 1;
        });
    } catch (error) {
        console.log("Error connecting to DB: ", error);
    }
}
