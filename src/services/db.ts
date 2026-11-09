import Database from "@tauri-apps/plugin-sql";
import dbConfig from "../../.env/db.config.json";
let db: Database | null = null;

export async function getDb() {
    if (!db ) {
        if (import.meta.env.DEV) {
            db = await Database.load(dbConfig.url);
            console.log("In Devlopment mode, connected to MySQL.");
        } else {
            db = await Database.load("sqlite:chrono.db");
            console.log("In Production mode, connected to SQLite.");
        }
       
        await db.execute(`
            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                status VARCHAR(50) DEFAULT 'Todo list'
            )
        `);
    }
    return db;
}