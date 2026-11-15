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
                id VARCHAR(64) PRIMARY KEY NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'todo',
                priority VARCHAR(20) NOT NULL DEFAULT 'medium',
                due_date VARCHAR(50) NOT NULL DEFAULT 'TBD',
                tag VARCHAR(50) NOT NULL DEFAULT 'General',
                assignee VARCHAR(20) NOT NULL DEFAULT 'ME',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
    }
    return db;
}