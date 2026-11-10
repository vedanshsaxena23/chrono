import { createContext, useEffect, useState } from "react"
import { getDb } from "../services/db";
import Loadingcomponent from "../components/loading";
import Logincomponent from "../components/login";
export interface User {
    username: string;
    email: string;
}

interface UserContextType {
    user: User | null;
    loading: boolean;
    login: (usernme: string, email: string) => Promise<void>;
    updatedetails: (oldusernme: string, newusername:string,  newemail: string) => Promise<void>;
    loggedin: boolean;
}
const UserContext = createContext<UserContextType | null>(null);


export function UserProvider({children}: {children: React.ReactNode}) {
    const [user, setUser] = useState<User|null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadUser() {
            try {
                const db = await getDb();
                await db.execute("Create table if not exists adminuser(name varchar(200), email varchar(200));");
                const rows:any = await db.select(
                    "Select * from adminuser;"
                );
                if (rows.length > 0) {
                    setUser({
                        username: rows[0].name,
                        email: rows[0].email,
                    });
                } else {
                    console.log("No user registered yet.");
                }
            } catch (err) {
                console.log("Failed to load user:", err);
            } finally {
                setLoading(false);
            }
           
        }
        if (user === null) {
            loadUser()
        };
    }, [])
    
    async function login(username:string, email: string) {
        const db = await getDb();
        await db.execute("Insert into adminuser (name, email) values ($1, $2);", [username, email]);
        
        setUser({username, email});
    }

    async function updatedetails(oldusernme: string, newusername: string, newemail:string) {
        const db = await getDb();
        await db.execute("update adminuser set name = $1, email = $2 where name = $3;", [newusername, newemail, oldusernme]);
    }

    const loggedin = user !== null;

    const mainlogic = () => {
        if (loading) {
            return <Loadingcomponent/>;
        } else {
            if (loggedin) {
                return children;
            } else {
                return <Logincomponent/>;
            }
        }
    }
    return (
        <UserContext.Provider value={{user, loading, login, updatedetails, loggedin}}>
            {mainlogic()}
        </UserContext.Provider>
    );
}